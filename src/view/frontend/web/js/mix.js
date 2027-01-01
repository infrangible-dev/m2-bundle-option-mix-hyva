/**
 * @author      Andreas Knollmann
 * @copyright   Copyright (c) 2014-2026 Softwareentwicklung Andreas Knollmann
 * @license     http://www.opensource.org/licenses/mit-license.php MIT
 */
/**
 * Adds a quantity field to each choice of the checkbox options of a bundle and shows how many pieces are missing.
 */
(function () {
    'use strict';

    /**
     * A choice of the bundle with its quantity field.
     *
     * @typedef {Object} MixField
     * @property {HTMLInputElement} choice
     * @property {HTMLInputElement} input
     * @property {String} optionId
     * @property {String} selectionId
     */

    const message = document.querySelector('[data-bundle-mix]'),
        texts = message.dataset,
        config = JSON.parse(texts.bundleMix),
        namePattern = /^bundle_option\[(\d+)]\[(\d+)]$/,
        fields = [];

    let isStarted = false;

    /**
     * Returns the entered quantity.
     *
     * @param {MixField} field
     * @returns {Number}
     */
    function getQuantity(field) {
        return Math.max(0, parseInt(field.input.value, 10) || 0);
    }

    /**
     * Returns the quantity of a choice in the edited bundle.
     *
     * @param {MixField} field
     * @returns {Number} 0 if it has none
     */
    function getEditedQuantity(field) {
        return parseInt((config.quantities[field.optionId] || {})[field.selectionId], 10) || 0;
    }

    /**
     * Returns the component of Hyvä that calculates the price of the bundle.
     *
     * @returns {Object|null} null before it is ready
     */
    function getBundleOptions() {
        const element = message.closest('[x-data]'),
            // eslint-disable-next-line infrangible/known-window-properties -- Hyvä writes it into its pages
            data = element && window.Alpine ? window.Alpine.$data(element) : null;

        return data && data.optionConfig ? data : null;
    }

    /**
     * Passes the quantity of a choice to the price calculation.
     *
     * @param {MixField} field
     */
    function updateChoice(field) {
        const quantity = getQuantity(field),
            bundleOptions = getBundleOptions(),
            option = bundleOptions ? bundleOptions.optionConfig.options[field.optionId] : null,
            selection = option ? option.selections[field.selectionId] : null;

        field.choice.checked = quantity > 0;

        if (selection) {
            selection.qty = quantity;
        }
    }

    /**
     * Returns the message for a number of pieces, or an empty text if it is allowed.
     *
     * @param {Number} pieces
     * @returns {String}
     */
    function getMessage(pieces) {
        if (pieces < config.minimum) {
            return texts.textMissing.replace('%1', String(config.minimum - pieces));
        }

        if (config.maximum > 0 && pieces > config.maximum) {
            return texts.textTooMany.replace('%1', String(pieces - config.maximum));
        }

        return '';
    }

    /**
     * Shows how many pieces are missing or too many.
     */
    function updateMessage() {
        const text = getMessage(fields.reduce(function (sum, field) {
            return sum + getQuantity(field);
        }, 0));

        message.textContent = text;
        message.hidden = text === '';

        document.querySelectorAll('#product-addtocart-button').forEach(function (button) {
            button.disabled = text !== '';
        });
    }

    /**
     * Updates the page after a quantity was changed.
     *
     * @param {MixField} field
     */
    function onChange(field) {
        const bundleOptions = getBundleOptions();

        field.input.value = String(getQuantity(field));
        updateChoice(field);
        updateMessage();

        if (bundleOptions) {
            bundleOptions.calculateTotalPrice();
        }
    }

    /**
     * Creates a button that changes the quantity by one.
     *
     * @param {MixField} field
     * @param {Number} step
     * @param {String} text
     * @param {String} label
     * @returns {HTMLButtonElement}
     */
    function createButton(field, step, text, label) {
        const button = document.createElement('button');

        button.type = 'button';
        button.className = 'bundle-mix-button';
        button.textContent = text;
        button.disabled = field.choice.disabled;
        button.setAttribute('aria-label', label + ': ' + field.input.getAttribute('aria-label'));
        button.addEventListener('click', function () {
            field.input.value = String(Math.max(0, getQuantity(field) + step));
            onChange(field);
        });

        return button;
    }

    /**
     * Adds the quantity field to a choice.
     *
     * @param {HTMLInputElement} choice
     * @param {String} optionId
     * @param {String} selectionId
     */
    function createField(choice, optionId, selectionId) {
        const input = document.createElement('input'),
            control = document.createElement('span'),
            field = {choice: choice, input: input, optionId: optionId, selectionId: selectionId};

        input.type = 'number';
        input.min = '0';
        input.step = '1';
        input.name = 'bundle_option_qty[' + optionId + '][' + selectionId + ']';
        input.className = 'form-input bundle-mix-quantity';
        input.disabled = choice.disabled;
        input.value = choice.checked ? String(getEditedQuantity(field) || 1) : '0';
        input.setAttribute('form', 'product_addtocart_form');
        input.setAttribute('aria-label', texts.textQuantity + ': ' +
            Array.from(choice.labels).map(function (label) {
                return label.textContent.trim().replace(/\s+/g, ' ');
            }).join(' '));
        input.addEventListener('change', onChange.bind(null, field));

        control.className = 'bundle-mix-control';
        control.append(
            createButton(field, -1, '−', texts.textDecrease),
            input,
            createButton(field, 1, '+', texts.textIncrease)
        );

        choice.classList.add('sr-only');
        choice.tabIndex = -1;
        choice.setAttribute('aria-hidden', 'true');
        choice.after(control);
        // a click on the name of the choice adds the first piece or removes all, before Hyvä calculates the price
        choice.addEventListener('change', function () {
            input.value = choice.checked ? '1' : '0';
            updateChoice(field);
            updateMessage();
        }, true);

        fields.push(field);
    }

    /**
     * Enters the default quantities of the preselected choices, as soon as Hyvä has the data of the bundle.
     */
    function start() {
        const bundleOptions = getBundleOptions();

        if (isStarted || !bundleOptions) {
            return;
        }

        isStarted = true;

        fields.forEach(function (field) {
            const option = bundleOptions.optionConfig.options[field.optionId],
                selection = option ? option.selections[field.selectionId] : null;

            if (selection && field.choice.checked && !getEditedQuantity(field)) {
                field.input.value = String(parseInt(selection.qty, 10) || 1);
            }

            updateChoice(field);
        });

        updateMessage();
        bundleOptions.calculateTotalPrice();
    }

    document.querySelectorAll('input[type="checkbox"][name^="bundle_option["]').forEach(function (choice) {
        const match = namePattern.exec(choice.name);

        if (match) {
            createField(choice, match[1], match[2]);
        }
    });

    updateMessage();
    // Hyvä starts the options when they get visible
    window.addEventListener('update-bundle-option-selection', start);
    start();
}());
