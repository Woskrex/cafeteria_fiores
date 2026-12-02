from rest_framework import serializers
from .models import Categoria, Producto
from rest_framework.validators import UniqueValidator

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