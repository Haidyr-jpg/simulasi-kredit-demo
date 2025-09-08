# Credit Simulation Widget - Embed System

This system allows third-party partners to embed the credit simulation form on their websites using a simple JavaScript widget.

## Features

- **Secure API Key Authentication**: Each partner gets a unique API key
- **Customizable Widget**: Configure theme, colors, and appearance
- **Cross-origin Security**: Control which domains can embed the widget
- **Responsive Design**: Works on all devices
- **Real-time Communication**: Get notified when simulations are completed

## Setup

1. **Create the database tables**:
   ```bash
   yarn setup:embed
   ```

2. **Add a new partner** (via Dashboard or API):
   - Go to `/dashboard/partners`
   - Click "Add Partner"
   - Enter partner details
   - Copy the generated API key

## Usage for Partners

### Option 1: Simple HTML Embed

```html
<!-- Add this to your website -->
<div id="credit-simulation-widget"></div>
<script>
  window.addEventListener('load', function() {
    const widget = new CreditSimulationWidget({
      apiKey: 'YOUR_API_KEY_HERE',
      containerId: 'credit-simulation-widget',
      width: '100%',
      height: '800px',
      theme: 'light',
      formType: 'new-vehicle'
    });
  });
</script>
<script src="https://your-domain.com/api/embed/widget.js"></script>
```

### Option 2: Data Attributes (Auto-initialization)

```html
<!-- Widget will auto-initialize -->
<div 
  id="credit-simulation-widget" 
  data-credit-simulation-widget 
  data-api-key="YOUR_API_KEY_HERE"
  data-width="100%"
  data-height="800px"
  data-theme="light"
  data-formType="new-vehicle"
></div>
<script src="https://your-domain.com/api/embed/widget.js"></script>
```

## Configuration Options

### Widget Configuration

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `apiKey` | string | required | Partner's API key |
| `containerId` | string | 'credit-simulation-widget' | Container element ID |
| `width` | string | '100%' | Widget width |
| `height` | string | '800px' | Widget height |
| `theme` | string | 'light' | Theme (light/dark) |
| `formType` | enum | 'new-vehicle'| new-vehicle, used-vehicle, fleet, multi-finance, new-motorcycle

### Partner Settings (Database)

```json
{
  "theme": "light",
  "primaryColor": "#1976d2",
  "title": "Credit Simulation",
  "showLogo": true,
  "hideSteps": ["step1", "step2"]
}
```

## Events

The widget communicates with the parent page through postMessage:

```javascript
window.addEventListener('message', function(event) {
  if (event.origin !== 'https://your-domain.com') return;
  
  switch (event.data.type) {
    case 'WIDGET_LOADED':
      console.log('Widget loaded:', event.data.data);
      break;
    case 'STEP_CHANGE':
      console.log('Step changed:', event.data.data);
      break;
    case 'SIMULATION_COMPLETE':
      console.log('Simulation completed:', event.data.data);
      break;
  }
});
```

## Security

- **API Key Validation**: Each request validates the API key
- **Origin Checking**: Optionally restrict to specific domains
- **HTTPS Only**: Recommend HTTPS for production
- **Sandboxed iFrame**: Widget runs in a sandboxed iframe

## Testing

1. Open `/test-widget.html` in your browser
2. Replace `YOUR_API_KEY_HERE` with a valid API key
3. Test the widget functionality

## API Endpoints

### Partner Management
- `GET /api/partners` - List all partners
- `POST /api/partners` - Create new partner
- `PUT /api/partners?id=<id>` - Update partner
- `DELETE /api/partners?id=<id>` - Delete partner

### Widget Validation
- `GET /api/embed/validate?api_key=<key>` - Validate API key
- `GET /api/embed/widget.js` - Get widget JavaScript

### Widget Page
- `GET /embed?api_key=<key>` - Embeddable widget page

## Troubleshooting

### Common Issues

1. **Widget not loading**: Check API key validity
2. **Access denied**: Verify allowed origins
3. **CORS errors**: Ensure proper domain configuration
4. **Styling issues**: Check theme settings

### Debug Mode

Add `?debug=true` to the embed URL to enable debug logging:
```
https://your-domain.com/embed?api_key=YOUR_KEY&debug=true
```

## Production Deployment

1. **Environment Variables**:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

2. **Domain Configuration**:
   - Update `WIDGET_CONFIG.baseUrl` in `widget.js`
   - Configure proper CORS headers
   - Set up SSL certificates

3. **Performance**:
   - Enable caching for widget.js
   - Optimize iframe loading
   - Monitor widget performance

## Support

For partner support and integration help, contact your development team or check the dashboard for configuration options.
