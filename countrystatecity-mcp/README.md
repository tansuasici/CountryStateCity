# @tansuasici/country-state-city-mcp

An [MCP](https://modelcontextprotocol.io) server for the Country State City world location database: 250 countries, 4,963 states and 147,737 cities. It runs locally over stdio and sends no data anywhere.

## Use it

Add it to your MCP client (Claude Desktop, Claude Code, Cursor and others):

```json
{
  "mcpServers": {
    "country-state-city": {
      "command": "npx",
      "args": ["-y", "@tansuasici/country-state-city-mcp"]
    }
  }
}
```

Or install it globally and run the `country-state-city-mcp` command.

The server reads its data from [`@tansuasici/country-state-city`](https://www.npmjs.com/package/@tansuasici/country-state-city), which is installed with it. Both packages share the same version number.

**Tools:** `search_countries`, `get_country`, `get_countries_by_region`, `get_states`, `search_states`, `get_cities`, `search_cities`, `get_stats`, `get_regions`, `get_timezones`, `get_currencies`.

**Resources:** `://countries`, `://countries/{iso2}`, `://countries/{iso2}/states`, `://states/{id}/cities`, `://stats`, `://snapshot`.

Full guide: https://countrystatecity.tansuasici.com/docs/mcp

## Licence

Code: MIT. Data: see the core package's `DATA_LICENSE.md`.
