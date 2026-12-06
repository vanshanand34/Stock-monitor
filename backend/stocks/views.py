from decouple import config
from rest_framework.response import Response
from rest_framework.views import APIView

from stocks.finnhub import FinnhubAPI, FinnHubError

FINNHUB_API_KEY = config("FINNHUB_API_KEY")
FINNHUB_BASE_URL = config("FINNHUB_BASE_URL")


class StockDataView(APIView):
    """
    View to handle stock data requests using the Finnhub API.
    """

    def get(self, request):
        stock_symbol = request.query_params.get("symbol")

        if not stock_symbol:
            return Response({"error": "Symbol query parameter is required"}, status=400)

        try:
            response = FinnhubAPI.get_stock_data(stock_symbol)
            return Response(
                {
                    "message": "Stock data fetched successfully",
                    "data": response,
                }
            )
        except FinnHubError as e:
            print(f"Error fetching {stock_symbol} stock data: {e}")
            return Response({"error": str(e)}, status=500)


class StockSearchView(APIView):
    """
    View to handle stock search requests using the Finnhub API.
    """

    def get(self, request):
        query = request.query_params.get("query")

        if not query:
            return Response({"error": "Query parameter is required"}, status=400)

        try:
            response = FinnhubAPI().search_stocks(query)
            return Response(
                {
                    "message": "Stock search results fetched successfully",
                    "data": response,
                }
            )
        except FinnHubError as e:
            print(f"Error searching stocks: {e}")
            return Response({"error": str(e)}, status=500)
