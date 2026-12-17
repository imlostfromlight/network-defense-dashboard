from django.urls import path
from .views import (
    DashboardView,
    ZoneListCreateView, ZoneDetailView,
    DeviceListCreateView, DeviceDetailView,
    AlertListCreateView, AlertDetailView,
    ResolveAlertView,
    ScanNetworkView, ImportDevicesView,
)

urlpatterns = [
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
    path('zones/', ZoneListCreateView.as_view(), name='zone-list'),
    path('zones/<int:pk>/', ZoneDetailView.as_view(), name='zone-detail'),
    path('devices/', DeviceListCreateView.as_view(), name='device-list'),
    path('devices/<int:pk>/', DeviceDetailView.as_view(), name='device-detail'),
    path('alerts/', AlertListCreateView.as_view(), name='alert-list'),
    path('alerts/<int:pk>/', AlertDetailView.as_view(), name='alert-detail'),
    path('alerts/<int:pk>/resolve/', ResolveAlertView.as_view(), name='alert-resolve'),
    path('devices/scan/', ScanNetworkView.as_view(), name='device-scan'),
    path('devices/import/', ImportDevicesView.as_view(), name='device-import'),
]
