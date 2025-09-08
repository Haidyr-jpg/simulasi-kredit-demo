/**
 * Credit Simulation Widget
 * Embeddable credit simulation form for third-party websites
 */

(function () {
    'use strict';

    // Widget configuration
    const WIDGET_CONFIG = {
        baseUrl: typeof window !== 'undefined' && window.location.origin.includes('localhost')
            ? 'http://localhost:3000'
            : (typeof window !== 'undefined' ? window.location.origin : 'https://your-domain.com'),
        defaultWidth: '100%',
        defaultHeight: '800px',
        containerClass: 'credit-simulation-widget'
    };

    /**
     * Credit Simulation Widget Class
     */
    class CreditSimulationWidget {
        constructor(config = {}) {
            this.config = {
                apiKey: config.apiKey || '',
                containerId: config.containerId || 'credit-simulation-widget',
                width: config.width || WIDGET_CONFIG.defaultWidth,
                height: config.height || WIDGET_CONFIG.defaultHeight,
                theme: config.theme || 'light',
                onLoad: config.onLoad || null,
                onError: config.onError || null,
                onComplete: config.onComplete || null,
                formType: config.formType || 'new-vehicle',
                price: config.price || '',
                vehicleBrand: config.vehicleBrand || '',
                vehicleModel: config.vehicleModel || '',
                year: config.year || ''
            };

            this.iframe = null;
            this.container = null;
            this.isLoaded = false;

            this.init();
        }

        /**
         * Initialize the widget
         */
        init() {
            if (!this.config.apiKey) {
                this.handleError('API key is required');
                return;
            }

            // Find or create container
            this.container = document.getElementById(this.config.containerId);
            if (!this.container) {
                this.handleError(`Container with ID '${this.config.containerId}' not found`);
                return;
            }

            this.createIframe();
            this.setupMessageListener();
        }

        /**
         * Create and configure iframe
         */
        createIframe() {
            const iframe = document.createElement('iframe');

            // Build the embed URL
            const embedUrl = new URL(`${WIDGET_CONFIG.baseUrl}/embed`);
            embedUrl.searchParams.set('api_key', this.config.apiKey);
            if (this.config.theme) {
                embedUrl.searchParams.set('theme', this.config.theme);
            }
            if (this.config.formType) {
                embedUrl.searchParams.set('type', this.config.formType);
            }
            // Support price, vehicle, and year as URL params
            if (this.config.price) {
                embedUrl.searchParams.set('price', this.config.price);
            }
            if (this.config.vehicleBrand) {
                embedUrl.searchParams.set('vehicleBrand', this.config.vehicleBrand);
            }
            if (this.config.vehicleModel) {
                embedUrl.searchParams.set('vehicleModel', this.config.vehicleModel);
            }
            if (this.config.year) {
                embedUrl.searchParams.set('year', this.config.year);
            }

            // Configure iframe
            iframe.src = embedUrl.toString();
            iframe.width = this.config.width;
            iframe.height = this.config.height;
            iframe.frameBorder = '0';
            iframe.style.border = 'none';
            iframe.style.width = this.config.width;
            iframe.style.height = this.config.height;
            iframe.allow = 'clipboard-read; clipboard-write';
            iframe.sandbox = 'allow-scripts allow-same-origin allow-forms allow-popups';

            // Add loading handler
            iframe.onload = () => {
                this.isLoaded = true;
                if (this.config.onLoad) {
                    this.config.onLoad();
                }
            };

            iframe.onerror = () => {
                this.handleError('Failed to load simulation widget');
            };

            // Add iframe to container
            this.container.appendChild(iframe);
            this.iframe = iframe;
        }

        /**
         * Setup message listener for iframe communication
         */
        setupMessageListener() {
            window.addEventListener('message', (event) => {
                // Verify origin
                if (event.origin !== WIDGET_CONFIG.baseUrl) {
                    return;
                }

                const { type, data } = event.data;

                switch (type) {
                    case 'WIDGET_LOADED':
                        this.handleWidgetLoaded(data);
                        break;
                    case 'WIDGET_ERROR':
                        this.handleError(data.message);
                        break;
                    case 'SIMULATION_COMPLETE':
                        this.handleSimulationComplete(data);
                        break;
                    case 'RESIZE_WIDGET':
                        this.handleResize(data);
                        break;
                }
            });
        }

        /**
         * Handle widget loaded event
         */
        handleWidgetLoaded(data) {
            console.log('Credit simulation widget loaded:', data);
            if (this.config.onLoad) {
                this.config.onLoad(data);
            }
        }

        /**
         * Handle simulation completion
         */
        handleSimulationComplete(data) {
            console.log('Simulation completed:', data);
            if (this.config.onComplete) {
                this.config.onComplete(data);
            }
        }

        /**
         * Handle widget resize
         */
        handleResize(data) {
            if (this.iframe && data.height) {
                this.iframe.style.height = data.height + 'px';
            }
        }

        /**
         * Handle errors
         */
        handleError(message) {
            console.error('Credit Simulation Widget Error:', message);
            if (this.config.onError) {
                this.config.onError(message);
            }
        }

        /**
         * Destroy the widget
         */
        destroy() {
            if (this.iframe) {
                this.iframe.remove();
                this.iframe = null;
            }
            this.isLoaded = false;
        }

        /**
         * Reload the widget
         */
        reload() {
            this.destroy();
            this.init();
        }
    }

    // Expose the widget class globally
    window.CreditSimulationWidget = CreditSimulationWidget;

    // Auto-initialize if data attributes are present
    document.addEventListener('DOMContentLoaded', function () {
        const autoInitElements = document.querySelectorAll('[data-credit-simulation-widget]');

        autoInitElements.forEach(element => {
            const config = {
                apiKey: element.dataset.apiKey || '',
                containerId: element.id || 'credit-simulation-widget',
                width: element.dataset.width || WIDGET_CONFIG.defaultWidth,
                height: element.dataset.height || WIDGET_CONFIG.defaultHeight,
                theme: element.dataset.theme || 'light',
                formType: element.dataset.formType || 'new-vehicle',
                price: element.dataset.price || '',
                vehicle: element.dataset.vehicle || '',
                year: element.dataset.year || ''
            };

            new CreditSimulationWidget(config);
        });
    });

})();
