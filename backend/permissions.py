from rest_framework.permissions import BasePermission, SAFE_METHODS


class EsEncargadoOLectura(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return (
            request.user.is_authenticated and
            request.user.is_staff and
            not request.user.groups.filter(name="barista").exists()
        )
