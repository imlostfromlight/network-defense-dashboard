from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import NetworkZone, Device, Alert
from .scanner import scan_network
from .serializers import (
    NetworkZoneSerializer, DeviceSerializer, AlertSerializer, DashboardSerializer
)
from users.permissions import Level2Permission, Level3Permission


def user_clearance_filter(queryset, user, field='min_clearance'):
    return queryset.filter(**{f'{field}__lte': user.security_level})


class DashboardView(APIView):
    def get(self, request):
        user = request.user
        zones = user_clearance_filter(NetworkZone.objects.all(), user)
        devices = Device.objects.filter(zone__in=zones)
        alerts = user_clearance_filter(Alert.objects.filter(zone__in=zones), user, 'min_clearance_to_view')
        active = alerts.filter(resolved=False)

        critical = active.filter(severity=4).count()
        high = active.filter(severity=3).count()

        if critical > 0:
            threat_level, threat_label = 4, 'Critical'
        elif high > 2:
            threat_level, threat_label = 3, 'High'
        elif active.count() > 0:
            threat_level, threat_label = 2, 'Elevated'
        else:
            threat_level, threat_label = 1, 'Normal'

        data = {
            'total_zones': zones.count(),
            'total_devices': devices.count(),
            'online_devices': devices.filter(status='online').count(),
            'compromised_devices': devices.filter(status='compromised').count(),
            'active_alerts': active.count(),
            'critical_alerts': critical,
            'high_alerts': high,
            'threat_level': threat_level,
            'threat_label': threat_label,
            'recent_alerts': active[:5],
        }
        return Response(DashboardSerializer(data).data)


class ZoneListCreateView(generics.ListCreateAPIView):
    serializer_class = NetworkZoneSerializer

    def get_queryset(self):
        return user_clearance_filter(NetworkZone.objects.all(), self.request.user)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [Level3Permission()]
        return super().get_permissions()


class ZoneDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = NetworkZoneSerializer

    def get_queryset(self):
        return user_clearance_filter(NetworkZone.objects.all(), self.request.user)

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [Level3Permission()]
        return super().get_permissions()


class DeviceListCreateView(generics.ListCreateAPIView):
    serializer_class = DeviceSerializer

    def get_queryset(self):
        user = self.request.user
        zones = user_clearance_filter(NetworkZone.objects.all(), user)
        qs = Device.objects.filter(zone__in=zones)
        zone_id = self.request.query_params.get('zone')
        if zone_id:
            qs = qs.filter(zone_id=zone_id)
        return qs

    def get_permissions(self):
        if self.request.method == 'POST':
            return [Level3Permission()]
        return super().get_permissions()


class DeviceDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DeviceSerializer

    def get_queryset(self):
        user = self.request.user
        zones = user_clearance_filter(NetworkZone.objects.all(), user)
        return Device.objects.filter(zone__in=zones)

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [Level3Permission()]
        return super().get_permissions()

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class AlertListCreateView(generics.ListCreateAPIView):
    serializer_class = AlertSerializer

    def get_queryset(self):
        user = self.request.user
        zones = user_clearance_filter(NetworkZone.objects.all(), user)
        qs = user_clearance_filter(
            Alert.objects.filter(zone__in=zones), user, 'min_clearance_to_view'
        )
        severity = self.request.query_params.get('severity')
        resolved = self.request.query_params.get('resolved')
        if severity:
            qs = qs.filter(severity=severity)
        if resolved is not None:
            qs = qs.filter(resolved=resolved.lower() == 'true')
        return qs

    def get_permissions(self):
        if self.request.method == 'POST':
            return [Level2Permission()]
        return super().get_permissions()


class AlertDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AlertSerializer

    def get_queryset(self):
        user = self.request.user
        zones = user_clearance_filter(NetworkZone.objects.all(), user)
        return user_clearance_filter(
            Alert.objects.filter(zone__in=zones), user, 'min_clearance_to_view'
        )

    def get_permissions(self):
        if self.request.method in ('PUT', 'PATCH', 'DELETE'):
            return [Level2Permission()]
        return super().get_permissions()

    def update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return super().update(request, *args, **kwargs)


class ResolveAlertView(APIView):
    permission_classes = [Level2Permission]

    def post(self, request, pk):
        user = request.user
        zones = user_clearance_filter(NetworkZone.objects.all(), user)
        try:
            alert = user_clearance_filter(
                Alert.objects.filter(zone__in=zones), user, 'min_clearance_to_view'
            ).get(pk=pk)
        except Alert.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)

        if alert.resolved:
            return Response({'detail': 'Already resolved.'}, status=status.HTTP_400_BAD_REQUEST)

        alert.resolve(user)
        return Response(AlertSerializer(alert).data)


class ScanNetworkView(APIView):
    permission_classes = [Level3Permission]

    def post(self, request):
        cidr = request.data.get('cidr', '').strip()
        if not cidr:
            return Response({'detail': 'cidr is required.'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            discovered = scan_network(cidr)
        except ValueError as e:
            return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'discovered': discovered, 'count': len(discovered)})


class ImportDevicesView(APIView):
    permission_classes = [Level3Permission]

    def post(self, request):
        hosts = request.data.get('hosts', [])
        zone_id = request.data.get('zone_id')
        device_type = request.data.get('device_type', 'workstation')

        if not zone_id:
            return Response({'detail': 'zone_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            zone = NetworkZone.objects.get(pk=zone_id, min_clearance__lte=request.user.security_level)
        except NetworkZone.DoesNotExist:
            return Response({'detail': 'Zone not found.'}, status=status.HTTP_404_NOT_FOUND)

        created = []
        skipped = []
        for host in hosts:
            ip = host.get('ip', '').strip()
            hostname = host.get('hostname', ip)
            if not ip:
                continue
            if Device.objects.filter(ip_address=ip).exists():
                skipped.append(ip)
                continue
            device = Device.objects.create(
                name=hostname,
                ip_address=ip,
                device_type=device_type,
                zone=zone,
                status='online',
            )
            created.append(DeviceSerializer(device).data)

        return Response({'created': created, 'skipped': skipped})
