from django.db import transaction
from rest_framework import serializers
from .models import Categoria, Producto, Pedido, DetallePedido
from rest_framework.validators import UniqueValidator
from datetime import datetime, time, timedelta
from django.utils import timezone

class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__'


class ProductoSerializer(serializers.ModelSerializer):
    codigo = serializers.RegexField(
        regex=r'^CAF-[0-9]{3}$',
        max_length=10,
        validators=[
            UniqueValidator(queryset=Producto.objects.all())
        ]
    )

    precio = serializers.IntegerField(
        min_value=100,
        max_value=20000
    )

    stock = serializers.IntegerField(
        min_value=0
    )

    class Meta:
        model = Producto
        fields = '__all__'

class DetallePedidoSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(
        source='producto.nombre',
        read_only=True
    )

    class Meta:
        model = DetallePedido
        fields = '__all__'


class PedidoSerializer(serializers.ModelSerializer):
    detalles = DetallePedidoSerializer(many=True, read_only=True)

    cliente_nombre = serializers.CharField(
        source='cliente.username',
        read_only=True
    )

    class Meta:
        model = Pedido
        fields = '__all__'

    class Meta:
        model = Pedido
        fields = '__all__'

class ItemPedidoSerializer(serializers.Serializer):
    producto = serializers.IntegerField(min_value=1)
    cantidad = serializers.IntegerField(min_value=1, max_value=10)


class CrearPedidoSerializer(serializers.Serializer):
    hora_retiro = serializers.TimeField()
    observacion = serializers.CharField(
        required=False,
        allow_blank=True,
        default=''
    )
    productos = ItemPedidoSerializer(
        many=True,
        allow_empty=False
    )

    def validate_productos(self, productos):
        total_unidades = sum(
            item['cantidad'] for item in productos
        )

        if total_unidades > 10:
            raise serializers.ValidationError(
                'El pedido no puede superar las 10 unidades.'
            )

        ids = [item['producto'] for item in productos]

        if len(ids) != len(set(ids)):
            raise serializers.ValidationError(
                'No se permiten productos duplicados.'
            )

        return productos


    def validate_hora_retiro(self, hora):
        if not time(4, 0) <= hora <= time(23, 59):
            raise serializers.ValidationError(
                'El retiro debe ser entre las 04:00 y las 23:59.'
            )

        ahora = timezone.localtime()
        retiro = datetime.combine(ahora.date(), hora)
        retiro = timezone.make_aware(retiro)

        if retiro < ahora + timedelta(minutes=20):
            raise serializers.ValidationError(
                'El retiro debe solicitarse con 20 minutos de anticipación.'
            )

        return hora

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop('productos')

        pedido = Pedido.objects.create(
            cliente=self.context['request'].user,
            **validated_data
        )

        total = 0

        for item in items:
            producto = Producto.objects.select_for_update().filter(
                id=item['producto']
            ).first()

            cantidad = item['cantidad']

            if producto is None:
                raise serializers.ValidationError({
                    'productos': 'El producto no existe.'
                })

            if not producto.disponible or not producto.categoria.activa:
                raise serializers.ValidationError({
                    'productos': 'El producto no está disponible.'
                })

            if producto.stock < cantidad:
                raise serializers.ValidationError({
                    'productos': f'Stock insuficiente para {producto.nombre}.'
                })

            subtotal = producto.precio * cantidad

            DetallePedido.objects.create(
                pedido=pedido,
                producto=producto,
                cantidad=cantidad,
                precio_unitario=producto.precio,
                subtotal=subtotal
            )

            producto.stock -= cantidad
            producto.save(update_fields=['stock'])

            total += subtotal

        pedido.total = total
        pedido.save(update_fields=['total'])

        return pedido