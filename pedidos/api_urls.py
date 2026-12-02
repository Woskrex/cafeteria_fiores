from django.urls import path, include

urlpatterns = [
    path('api/', include('pedidos.api_urls')),
]