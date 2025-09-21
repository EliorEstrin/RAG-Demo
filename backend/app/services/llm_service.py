from typing import List, Dict, Any, Optional
import openai
import google.generativeai as genai
from langchain.llms import OpenAI
from langchain.chat_models import ChatOpenAI
from app.core.config import settings
from app.models.schemas import LLMProvider, LLMModelInfo

class LLMService:
    def __init__(self):
        if settings.openai_api_key:
            openai.api_key = settings.openai_api_key

        if settings.gemini_api_key:
            genai.configure(api_key=settings.gemini_api_key)

    def generate_response(
        self,
        prompt: str,
        context_documents: List[str],
        provider: LLMProvider,
        model_name: Optional[str] = None
    ) -> str:
        """Generate response using specified LLM provider"""

        # Create context from retrieved documents
        context = "\n\n".join([f"Document {i+1}:\n{doc}" for i, doc in enumerate(context_documents)])

        # Create the full prompt
        full_prompt = f"""Context information is below:
{context}

Given the context information and not prior knowledge, answer the query.
Query: {prompt}

Answer:"""

        if provider == LLMProvider.OPENAI:
            return self._generate_openai_response(full_prompt, model_name)
        elif provider == LLMProvider.GEMINI:
            return self._generate_gemini_response(full_prompt, model_name)
        elif provider == LLMProvider.ANTHROPIC:
            return self._generate_anthropic_response(full_prompt, model_name)
        else:
            raise ValueError(f"Unsupported LLM provider: {provider}")

    def _generate_openai_response(self, prompt: str, model_name: Optional[str] = None) -> str:
        """Generate response using OpenAI"""
        if not settings.openai_api_key:
            raise ValueError("OpenAI API key not configured")

        model = model_name or settings.default_llm_model

        try:
            client = openai.OpenAI(api_key=settings.openai_api_key)
            response = client.chat.completions.create(
                model=model,
                messages=[
                    {"role": "system", "content": "You are a helpful assistant that answers questions based on the provided context. If you cannot answer based on the context, say so."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=1000,
                temperature=0.1
            )
            return response.choices[0].message.content.strip()
        except Exception as e:
            raise Exception(f"OpenAI API error: {str(e)}")

    def _generate_gemini_response(self, prompt: str, model_name: Optional[str] = None) -> str:
        """Generate response using Google Gemini"""
        if not settings.gemini_api_key:
            raise ValueError("Gemini API key not configured")

        model_name = model_name or "gemini-pro"

        try:
            model = genai.GenerativeModel(model_name)
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception as e:
            raise Exception(f"Gemini API error: {str(e)}")

    def _generate_anthropic_response(self, prompt: str, model_name: Optional[str] = None) -> str:
        """Generate response using Anthropic Claude"""
        # Note: This would require the anthropic library
        # For now, return a placeholder
        raise NotImplementedError("Anthropic integration not implemented yet")

    def get_available_models(self) -> List[LLMModelInfo]:
        """Get list of available LLM models"""
        models = []

        if settings.openai_api_key:
            models.extend([
                LLMModelInfo(
                    provider="openai",
                    model_name="gpt-3.5-turbo",
                    description="Fast, capable model for most tasks",
                    context_length=4096
                ),
                LLMModelInfo(
                    provider="openai",
                    model_name="gpt-4",
                    description="More capable but slower model",
                    context_length=8192
                ),
                LLMModelInfo(
                    provider="openai",
                    model_name="gpt-4-turbo-preview",
                    description="Latest GPT-4 with longer context",
                    context_length=128000
                )
            ])

        if settings.gemini_api_key:
            models.extend([
                LLMModelInfo(
                    provider="gemini",
                    model_name="gemini-pro",
                    description="Google's powerful language model",
                    context_length=32768
                ),
                LLMModelInfo(
                    provider="gemini",
                    model_name="gemini-pro-vision",
                    description="Gemini with vision capabilities",
                    context_length=32768
                )
            ])

        return models

    def test_provider_connection(self, provider: LLMProvider) -> bool:
        """Test if provider is properly configured and accessible"""
        try:
            if provider == LLMProvider.OPENAI and settings.openai_api_key:
                client = openai.OpenAI(api_key=settings.openai_api_key)
                client.models.list()
                return True
            elif provider == LLMProvider.GEMINI and settings.gemini_api_key:
                # Simple test generation
                model = genai.GenerativeModel("gemini-pro")
                model.generate_content("Hello")
                return True
            elif provider == LLMProvider.ANTHROPIC and settings.anthropic_api_key:
                # Would test Anthropic connection here
                return False
            else:
                return False
        except Exception:
            return False

# Global instance
llm_service = LLMService()