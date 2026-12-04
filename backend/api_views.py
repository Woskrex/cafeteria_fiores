from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import viewsets, status
from .models import Categoria, Producto
from .serializers import CategoriaSerializer, ProductoSerializer
from .permissions import EsEncargadoOLectura
from django.db.models import Q, ProtectedError
from .models import Pedido
from .serializers import PedidoSerializer, CrearPedidoSerializer
from django.utils import timezone
from rest_framework.decorators import action
from django.db import transaction
from django.db.models import F

@api_view(['GET'])
def me(request):
    usuario = request.user
    if usuario.is_staff:
        if usuario.groups.filter(name="barista").exists():
            rol = "barista"
        else:
            rol = "encargado"
    else:
        rol = "cliente"

    return Response({
        'id': usuario.id,
        'username': usuario.username,
        'rol': rol,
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


class PedidoViewSet(viewsets.ModelViewSet):
    queryset = Pedido.objects.all()
    serializer_class = PedidoSerializer

    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        usuario = self.request.user
        pedidos = Pedido.objects.all().order_by('-fecha')

        if usuario.is_staff:
            pedidos = pedidos.filter(
                fecha__date=timezone.localdate()
            )

            estado = self.request.query_params.get('estado')

            if estado:
                pedidos = pedidos.filter(estado=estado)

            return pedidos

        return pedidos.filter(cliente=usuario)

    def create(self, request, *args, **kwargs):
        if request.user.is_staff:
            return Response(
                {'detail': 'Solo los clientes pueden crear pedidos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = CrearPedidoSerializer(
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)
        pedido = serializer.save()

        return Response(
            PedidoSerializer(pedido).data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def cancelar(self, request, pk=None):
        if request.user.is_staff:
            return Response(
                {'detail': 'Solo los clientes pueden cancelar pedidos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        pedido = self.get_object()

        pedido = Pedido.objects.select_for_update().get(
            pk=pedido.pk
        )

        if pedido.estado != 'Pendiente':
            return Response(
                {'detail': 'Solo se pueden cancelar pedidos pendientes.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        for detalle in pedido.detalles.all():
            Producto.objects.filter(
                id=detalle.producto_id
            ).update(
                stock=F('stock') + detalle.cantidad
            )

        pedido.estado = 'Cancelado'
        pedido.save(update_fields=['estado'])

        return Response(PedidoSerializer(pedido).data)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def avanzar(self, request, pk=None):
        if not request.user.is_staff:
            return Response(
                {'detail': 'Solo el encargado puede avanzar pedidos.'},
                status=status.HTTP_403_FORBIDDEN
            )

        pedido = self.get_object()

        pedido = Pedido.objects.select_for_update().get(
            pk=pedido.pk
        )

        flujo = {
            'Pendiente': 'En preparación',
            'En preparación': 'Listo',
            'Listo': 'Entregado',
        }

        siguiente = flujo.get(pedido.estado)

        if siguiente is None:
            return Response(
                {'detail': 'Este pedido no puede avanzar.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        pedido.estado = siguiente
        pedido.save(update_fields=['estado'])

        return Response(PedidoSerializer(pedido).data)