from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import viewsets, status
from .models import Categoria, Producto
from .serializers import CategoriaSerializer, ProductoSerializer
from .permissions import EsEncargadoOLectura
from django.db.models import Q, ProtectedError


@api_view(['GET'])
def me(request):
    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'rol': 'encargado' if request.user.is_staff else 'cliente',
    })


class CategoriaViewSet(viewsets.ModelViewSet):
    queryset = Categoria.objects.all().order_by('id')
    serializer_class = CategoriaSerializer
    permission_classes = [EsEncargadoOLectura]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'No se puede eliminar una categoría con productos.'},
                status=status.HTTP_409_CONFLICT
            )


class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all().order_by('id')
    serializer_class = ProductoSerializer
    permission_classes = [EsEncargadoOLectura]

    def get_queryset(self):
        productos = super().get_queryset()

        buscar = self.request.query_params.get('buscar')
        categoria = self.request.query_params.get('categoria')
        disponible = self.request.query_params.get('disponible')

        if buscar:
            productos = productos.filter(
                Q(nombre__icontains=buscar) |
                Q(codigo__icontains=buscar)
            )

        if categoria and categoria.isdigit():
            productos = productos.filter(categoria_id=categoria)

        if disponible in ['true', 'false']:
            productos = productos.filter(
                disponible=(disponible == 'true')
            )

        return productos

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': 'No se puede eliminar un producto asociado a pedidos.'},
                status=status.HTTP_409_CONFLICT
            )