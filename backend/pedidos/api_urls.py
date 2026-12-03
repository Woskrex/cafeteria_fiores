from django.urls import path
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)
from .api_views import me
from django.urls import include
from rest_framework.routers import DefaultRouter
from .api_views import CategoriaViewSet, ProductoViewSet, PedidoViewSet

router = DefaultRouter()
router.register('categorias', CategoriaViewSet)
router.register('productos', ProductoViewSet)
router.register('pedidos', PedidoViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('me/', me, name='me'),
    path('auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]