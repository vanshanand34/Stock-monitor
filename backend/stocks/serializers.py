from rest_framework import serializers


class StockSearchSerializer(serializers.Serializer):
    """Serializer for validating stock search query parameters."""

    query = serializers.CharField(max_length=100, required=True)


class StockDataSerializer(serializers.Serializer):
    """Serializer for validating stock data query parameters."""

    symbol = serializers.CharField(max_length=10, required=True)
