from django.urls import path

from . import views

urlpatterns = [
    path("stocks/search", views.StockSearchView.as_view(), name="stock-search"),
    path("stocks", views.StockDataView.as_view(), name="stock-data"),
]
