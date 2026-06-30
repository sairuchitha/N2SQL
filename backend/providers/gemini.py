import google.generativeai as genai
from .base import LLMProvider


class GeminiProvider(LLMProvider):
    def __init__(self, api_key: str, model: str = "gemini-1.5-pro"):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel(
            model_name=model,
            system_instruction=None,  # set per-call
        )
        self._model_name = model
        self._api_key = api_key

    async def complete(self, system: str, user: str) -> str:
        # Gemini doesn't support async natively in the SDK; wrap synchronously
        import asyncio
        m = genai.GenerativeModel(
            model_name=self._model_name,
            system_instruction=system,
        )
        genai.configure(api_key=self._api_key)
        loop = asyncio.get_event_loop()
        resp = await loop.run_in_executor(
            None,
            lambda: m.generate_content(user),
        )
        return resp.text
