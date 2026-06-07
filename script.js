// Get elements from the page.
const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const convertButton = document.getElementById('convert-button');
const resultBox = document.getElementById('result');
const statusText = document.getElementById('status');

// Exchange rate API endpoint (base USD).
const API_URL = 'https://open.er-api.com/v6/latest/USD';
let exchangeRates = null;

// Fetch exchange rates when the page loads.
window.addEventListener('DOMContentLoaded', async () => {
  statusText.textContent = 'Loading exchange rates...';

  try {
    const response = await fetch(API_URL);
    const data = await response.json();

    if (data.result !== 'success') {
      throw new Error('Unable to load rates');
    }

    exchangeRates = data.rates;
    fillCurrencyDropdowns(exchangeRates);
    statusText.textContent = 'Exchange rates loaded. Ready to convert.';
  } catch (error) {
    statusText.textContent = 'Failed to load exchange rates. Check your connection.';
    resultBox.textContent = 'Please refresh the page and try again.';
    convertButton.disabled = true;
    console.error('Currency API error:', error);
  }
});

// Fill the "From" and "To" dropdowns with currency codes.
function fillCurrencyDropdowns(rates) {
  const currencyCodes = Object.keys(rates).sort();

  currencyCodes.forEach(code => {
    const optionFrom = document.createElement('option');
    optionFrom.value = code;
    optionFrom.textContent = code;
    fromCurrency.appendChild(optionFrom);

    const optionTo = document.createElement('option');
    optionTo.value = code;
    optionTo.textContent = code;
    toCurrency.appendChild(optionTo);
  });

  fromCurrency.value = 'USD';
  toCurrency.value = 'EUR';
}

// Convert the amount when the button is clicked.
convertButton.addEventListener('click', () => {
  const amount = parseFloat(amountInput.value);
  const fromCode = fromCurrency.value;
  const toCode = toCurrency.value;

  if (!exchangeRates) {
    return;
  }

  if (Number.isNaN(amount) || amount < 0) {
    resultBox.textContent = 'Please enter a valid amount greater than or equal to 0.';
    return;
  }

  const fromRate = exchangeRates[fromCode];
  const toRate = exchangeRates[toCode];

  if (!fromRate || !toRate) {
    resultBox.textContent = 'Currency rates are not available for the selected currencies.';
    return;
  }

  const convertedAmount = convertCurrency(amount, fromRate, toRate);
  const formattedAmount = convertedAmount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  resultBox.textContent = `${amount} ${fromCode} = ${formattedAmount} ${toCode}`;
});

// Convert using the API rates relative to USD.
function convertCurrency(amount, fromRate, toRate) {
  return (amount / fromRate) * toRate;
}
