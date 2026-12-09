# API and Government Data

## Current government integration
The browser calls the data.gov.in resource for current daily mandi prices sourced from AGMARKNET:

`GET https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=<KEY>&format=json&limit=100&filters[state]=Chhattisgarh`

Optional filters supported by the client: district, market and commodity. Records are normalized from state, district, market, commodity, variety, arrival_date, min_price, max_price and modal_price. Prices are treated as rupees per quintal, matching the resource fields.

## API key
The user registers on data.gov.in, copies the free API key from My Account and pastes it into the app. The key is stored only in localStorage on that device, is never committed, and is sent only to api.data.gov.in.

## Honest states
No key, invalid key, network/CORS failure and empty records each show a clear message. The app never fabricates government prices and never labels demo or agent data as official.

## Future sources to investigate
- AGMARKNET for official mandi price publication.
- data.gov.in for registered API access, update frequency and licence terms.
- e-NAM for electronic trading, bidding, assaying and payments context.
- IMD for weather inputs.

Before production launch, confirm API registration, rate limits, attribution, redistribution rights and update timing for each source.
