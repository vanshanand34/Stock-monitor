from decouple import config
from rest_framework import generics
from rest_framework.response import Response

from stocks.finnhub import FinnhubAPI, FinnHubError
from stocks.serializers import StockDataSerializer, StockSearchSerializer

FINNHUB_API_KEY = config("FINNHUB_API_KEY")
FINNHUB_BASE_URL = config("FINNHUB_BASE_URL")


class ValidateQueryParamView(generics.GenericAPIView):
    """
    A generic view to validate query parameters using a specified serializer.
    """

    serializer_class = (
        None  # This should be set to the appropriate serializer class in subclasses.
    )

    def get(self, request, *args, **kwargs):
        """
        Handle GET requests and validate query parameters.
        """
        serializer = self.get_serializer(data=request.query_params)
        serializer.is_valid(raise_exception=True)
        return self.handle_validated_data(serializer.validated_data)

    def handle_validated_data(self, validated_data):
        """
        Handle the validated data. This method should be overridden in subclasses.
        """
        raise NotImplementedError("Subclasses must implement this method.")


class StockDataView(ValidateQueryParamView):
    """
    View to handle stock data requests using the Finnhub API.
    """

    serializer_class = StockDataSerializer

    def handle_validated_data(self, validated_data):
        stock_symbol = validated_data.get("symbol")
        try:
            response = FinnhubAPI.get_stock_data(stock_symbol)
            return Response(
                {
                    "data": response,
                }
            )
        except FinnHubError as e:
            print(f"Error fetching {stock_symbol} stock data: {e}")
            return Response({"error": "Failed to fetch stock data"}, status=500)


class StockSearchView(ValidateQueryParamView):
    """
    View to handle stock search requests using the Finnhub API.
    """

    serializer_class = StockSearchSerializer

    def handle_validated_data(self, validated_data):
        query = validated_data.get("query")
        try:
            response = FinnhubAPI.search_stocks(query)
            return Response(
                {
                    "data": response,
                }
            )
        except FinnHubError as e:
            print(f"Error searching stock {query}: {e}")
            return Response({"error": "Failed to search stocks"}, status=500)
