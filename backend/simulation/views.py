import random
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, generics
from network.models import NetworkZone, Device, Alert
from users.permissions import Level3Permission
from .models import SimulationRun
from .scenarios import SCENARIOS, SCENARIOS_BY_ID
from .serializers import SimulationRunSerializer


class ScenarioListView(APIView):
    def get(self, request):
        return Response(SCENARIOS)


class RunSimulationView(APIView):
    permission_classes = [Level3Permission]

    def post(self, request):
        scenario_id = request.data.get('scenario_id')
        zone_id = request.data.get('zone_id')

        scenario = SCENARIOS_BY_ID.get(scenario_id)
        if not scenario:
            return Response({'detail': 'Unknown scenario.'}, status=status.HTTP_400_BAD_REQUEST)

        zone = None
        if zone_id:
            try:
                zone = NetworkZone.objects.get(pk=zone_id, min_clearance__lte=request.user.security_level)
            except NetworkZone.DoesNotExist:
                return Response({'detail': 'Zone not found or insufficient clearance.'}, status=status.HTTP_404_NOT_FOUND)

        devices_in_zone = list(Device.objects.filter(zone=zone)) if zone else list(Device.objects.all())
        alerts_created = 0
        devices_compromised = 0
        created_alert_ids = []

        for phase in scenario['phases']:
            alert = Alert.objects.create(
                title=phase['title'],
                description=phase['description'],
                severity=phase['severity'],
                zone=zone,
                min_clearance_to_view=phase['min_clearance_to_view'],
            )
            created_alert_ids.append(alert.id)
            alerts_created += 1

            if phase['compromise'] and devices_in_zone:
                target = random.choice(devices_in_zone)
                if target.status not in ('compromised',):
                    target.status = 'compromised'
                    target.save()
                    alert.device = target
                    alert.save()
                    devices_compromised += 1

        run = SimulationRun.objects.create(
            scenario_id=scenario_id,
            scenario_name=scenario['name'],
            triggered_by=request.user,
            target_zone=zone,
            alerts_created=alerts_created,
            devices_compromised=devices_compromised,
        )

        return Response({
            'run': SimulationRunSerializer(run).data,
            'alert_ids': created_alert_ids,
            'message': f'Simulation complete. {alerts_created} alerts created, {devices_compromised} devices compromised.',
        })


class SimulationRunListView(generics.ListAPIView):
    permission_classes = [Level3Permission]
    serializer_class = SimulationRunSerializer
    queryset = SimulationRun.objects.all()
