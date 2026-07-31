"""Config flow for JDownloader Local API integration."""

import logging
from typing import Any

import aiohttp
import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, OptionsFlow
from homeassistant.const import CONF_NAME, CONF_URL
from homeassistant.core import callback
from homeassistant.data_entry_flow import FlowResult

from .const import (
    CONF_API_URL,
    CONF_REFRESH_INTERVAL,
    DEFAULT_API_URL,
    DEFAULT_NAME,
    DEFAULT_REFRESH_INTERVAL,
    DOMAIN,
)

_LOGGER = logging.getLogger(__name__)


class JDownloaderConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for JDownloader."""

    VERSION = 1

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Handle the user step."""
        errors: dict[str, str] = {}

        if user_input is not None:
            try:
                api_url = user_input.get(CONF_API_URL, DEFAULT_API_URL)
                await self._test_api_connection(api_url)
                # Unique ID based on URL to allow multiple instances
                unique_id = api_url.replace("http://", "").replace("https://", "").replace("/", "").strip()
                await self.async_set_unique_id(unique_id)
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=user_input.get(CONF_NAME, DEFAULT_NAME),
                    data={
                        CONF_NAME: user_input.get(CONF_NAME, DEFAULT_NAME),
                        CONF_API_URL: api_url,
                        CONF_REFRESH_INTERVAL: user_input.get(
                            CONF_REFRESH_INTERVAL, DEFAULT_REFRESH_INTERVAL
                        ),
                    },
                )
            except CannotConnect:
                errors["base"] = "cannot_connect"
            except InvalidAuth:
                errors["base"] = "invalid_auth"
            except Exception:  # pylint: disable=broad-except
                _LOGGER.exception("Unexpected exception")
                errors["base"] = "unknown"

        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_NAME, default=DEFAULT_NAME): str,
                    vol.Required(CONF_API_URL, default=DEFAULT_API_URL): str,
                    vol.Required(
                        CONF_REFRESH_INTERVAL, default=DEFAULT_REFRESH_INTERVAL
                    ): vol.All(vol.Coerce(int), vol.Range(min=5, max=3600)),
                }
            ),
            errors=errors,
        )

    async def _test_api_connection(self, api_url: str) -> None:
        """Test connection to the JDownloader API."""
        try:
            async with aiohttp.ClientSession() as session:
                url = f"{api_url}/device/ping"
                async with session.get(url, timeout=10) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        if data.get("data"):
                            return
                    raise CannotConnect
        except aiohttp.ClientError:
            raise CannotConnect


class JDownloaderOptionsFlow(OptionsFlow):
    """Handle options flow."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> FlowResult:
        """Manage the options."""
        if user_input is None:
            return self.async_show_form(
                step_id="init",
                data_schema=vol.Schema(
                    {
                        vol.Required(
                            CONF_API_URL,
                            default=self.config_entry.data.get(
                                CONF_API_URL, DEFAULT_API_URL
                            ),
                        ): str,
                        vol.Required(
                            CONF_REFRESH_INTERVAL,
                            default=self.config_entry.data.get(
                                CONF_REFRESH_INTERVAL, DEFAULT_REFRESH_INTERVAL
                            ),
                        ): vol.All(vol.Coerce(int), vol.Range(min=5, max=3600)),
                    }
                ),
            )

        return self.async_create_entry(title="", data=user_input)


class CannotConnect(Exception):
    """Error to indicate cannot connect."""


class InvalidAuth(Exception):
    """Error to indicate invalid authentication."""
