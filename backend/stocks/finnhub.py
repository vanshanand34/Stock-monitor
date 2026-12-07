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
    BASE_URL = config("FINNHUB_BASE_URL", default="https://finnhub.io/api/v1")
    API_KEY = config("FINNHUB_API_KEY")

    @staticmethod
    def get_stock_data(symbol: str):
        url = f"{FinnhubAPI.BASE_URL}/quote?symbol={encode_uri_component(symbol)}&token={FinnhubAPI.API_KEY}"

        response = requests.get(url)

        if response.status_code == 200:
            return response.json()
        else:
            raise FinnHubError(f"Error fetching stock data: {response.status_code}")

    @staticmethod
    def search_stocks(query: str):
        url = f"{FinnhubAPI.BASE_URL}/search?q={encode_uri_component(query)}&token={FinnhubAPI.API_KEY}"

        response = requests.get(url)

        if response.status_code == 200:
            return response.json()
        else:
            raise FinnHubError(f"Error searching stocks: {response.status_code}")
