from urllib import parse

import requests
from decouple import config


def encode_uri_component(text):
    """
    Encodes a URI component by escaping special characters.
    This function is similar to JavaScript's encodeURIComponent function.
    Args:
        text (str): The text to be encoded.
    Returns:
        str: The encoded URI component.
    """

    # JavaScript's encodeURIComponent escapes '/' but leaves '~()*!' unencoded
    return parse.quote(str(text), safe="~()*!'")


class FinnHubError(Exception):
    """Custom exception for FinnHub API errors."""


class FinnhubAPI:
    """
    A class to interact with the Finnhub API for stock data and search functionality.
    """

    BASE_URL = config("FINNHUB_BASE_URL", default="https://finnhub.io/api/v1")
    API_KEY = config("FINNHUB_API_KEY")

    @staticmethod
    def get_stock_data(symbol: str):
        """Fetch stock data for a given symbol using the Finnhub API."""

        FinnhubAPI.ensure_api_key()

        url = f"{FinnhubAPI.BASE_URL}/quote?symbol={encode_uri_component(symbol)}&token={FinnhubAPI.API_KEY}"

        response = requests.get(url)

        if response.status_code == 200:
            return response.json()
        else:
            raise FinnHubError(f"Error fetching stock data: {response.status_code}")

    @staticmethod
    def search_stocks(query: str):
        """Search for stocks using the Finnhub API."""

        FinnhubAPI.ensure_api_key()

        url = f"{FinnhubAPI.BASE_URL}/search?q={encode_uri_component(query)}&token={FinnhubAPI.API_KEY}"

        response = requests.get(url)

        if response.status_code == 200:
            return response.json()
        else:
            raise FinnHubError(f"Error searching stocks: {response.status_code}")

    @staticmethod
    def ensure_api_key():
        """
        Ensures that the FinnHub API key is set. Raises an error if not set.
        """
        if not FinnhubAPI.API_KEY:
            raise FinnHubError(
                "FinnHub API key is not set. Please provide a valid API key in the environment variables."
            )
