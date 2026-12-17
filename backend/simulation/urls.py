from django.urls import path
from .views import ScenarioListView, RunSimulationView, SimulationRunListView

urlpatterns = [
    path('simulation/scenarios/', ScenarioListView.as_view(), name='scenarios'),
    path('simulation/run/', RunSimulationView.as_view(), name='run-simulation'),
    path('simulation/history/', SimulationRunListView.as_view(), name='simulation-history'),
]
