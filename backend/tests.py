from django.contrib.auth.models import Group, User
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Categoria, Pedido, Producto


class RolesApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.encargado = User.objects.create_user(
            username='encargado',
            password='test-password'
        )
        self.encargado.is_staff = True
        self.encargado.save(update_fields=['is_staff'])

        self.barista = User.objects.create_user(
            username='barista',
            password='test-password',
            is_staff=True
        )
        self.barista.groups.add(Group.objects.create(name='barista'))

        self.cliente = User.objects.create_user(
            username='cliente',
            password='test-password'
        )

        self.categoria = Categoria.objects.create(
            nombre='Cafés',
            descripcion='Bebidas de café'
        )
        self.producto = Producto.objects.create(
            categoria=self.categoria,
            codigo='CAF-001',
            nombre='Espresso',
            precio=1800,
            stock=10
        )

    def test_me_reports_each_role(self):
        for usuario, rol in (
            (self.encargado, 'encargado'),
            (self.barista, 'barista'),
            (self.cliente, 'cliente'),
        ):
            with self.subTest(rol=rol):
                self.client.force_authenticate(user=usuario)
                response = self.client.get('/api/me/')
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.data['rol'], rol)

    def test_barista_can_read_catalog_but_cannot_modify_it(self):
        self.client.force_authenticate(user=self.barista)

        self.assertEqual(
            self.client.get('/api/productos/').status_code,
            200
        )
        self.assertEqual(
            self.client.post('/api/productos/', {
                'categoria': self.categoria.id,
                'codigo': 'CAF-002',
                'nombre': 'Latte',
                'precio': 2600,
                'stock': 10,
            }).status_code,
            403
        )
        self.assertEqual(
            self.client.patch(f'/api/productos/{self.producto.id}/', {
                'nombre': 'Latte',
            }).status_code,
            403
        )
        self.assertEqual(
            self.client.delete(f'/api/productos/{self.producto.id}/').status_code,
            403
        )
        self.assertEqual(
            self.client.post('/api/categorias/', {
                'nombre': 'Tés',
                'descripcion': 'Infusiones',
            }).status_code,
            403
        )

    def test_barista_can_advance_order_status(self):
        pedido = Pedido.objects.create(
            cliente=self.cliente,
            hora_retiro='12:00'
        )
        self.client.force_authenticate(user=self.barista)

        response = self.client.post(
            f'/api/pedidos/{pedido.id}/avanzar/'
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['estado'], 'En preparación')

    def test_barista_can_filter_todays_orders_by_status(self):
        pedido = Pedido.objects.create(
            cliente=self.cliente,
            hora_retiro='12:00',
            estado='Pendiente'
        )
        self.client.force_authenticate(user=self.barista)

        response = self.client.get('/api/pedidos/?estado=Pendiente')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item['id'] for item in response.data['results']],
            [pedido.id]
        )

    def test_encargado_can_create_products(self):
        self.client.force_authenticate(user=self.encargado)

        response = self.client.post('/api/productos/', {
            'categoria': self.categoria.id,
            'codigo': 'CAF-002',
            'nombre': 'Latte',
            'precio': 2600,
            'stock': 10,
        })

        self.assertEqual(response.status_code, 201)
