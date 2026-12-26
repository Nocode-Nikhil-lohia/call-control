const fs = require('fs');
const path = require('path');
const baseConfig = require('./config');

const STORE_PATH = path.join(__dirname, 'providers.json');
const PROVIDER_ORDER = ['vapi', 'retell', 'custom'];

const ALLOWED_FIELDS = {
  vapi: ['apiKey', 'phoneNumberId', 'assistantId', 'apiBaseUrl'],
  retell: ['apiKey', 'fromNumber', 'agentId', 'apiBaseUrl'],
  custom: ['name', 'apiKey', 'apiBaseUrl', 'phoneNumberId', 'assistantId']
};

function hasUsableConfigKey() {
  return Boolean(baseConfig.apiKey && baseConfig.apiKey !== 'your-vapi-api-key');
}

function defaultState() {
  return {
    active: 'vapi',
    providers: {
      vapi: {
        name: 'Vapi',
        apiKey: hasUsableConfigKey() ? baseConfig.apiKey : '',
        phoneNumberId: baseConfig.phoneNumberId || '',
        assistantId: baseConfig.assistantId || '',
        apiBaseUrl: baseConfig.apiBaseUrl || 'https://api.vapi.ai'
      },
      retell: {
        name: 'Retell',
        apiKey: '',
        fromNumber: '',
        agentId: '',
        apiBaseUrl: 'https://api.retellai.com'
      },
      custom: {
        name: 'Custom provider',
        apiKey: '',
        apiBaseUrl: '',
        phoneNumberId: '',
        assistantId: ''
      }
    }
  };
}

function loadState() {
  const state = defaultState();

  if (!fs.existsSync(STORE_PATH)) {
    return state;
  }

  try {
    const saved = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));

    if (saved && PROVIDER_ORDER.includes(saved.active)) {
      state.active = saved.active;
    }

    if (saved && saved.providers) {
      PROVIDER_ORDER.forEach((id) => {
        const savedProvider = saved.providers[id];
        if (!savedProvider) return;

        ALLOWED_FIELDS[id].forEach((field) => {
          if (typeof savedProvider[field] === 'string' && savedProvider[field].trim() !== '') {
            state.providers[id][field] = savedProvider[field].trim();
          }
        });
      });
    }
  } catch (err) {
    console.warn('Could not read provider settings file:', err.message);
  }

  return state;
}

function saveState(state) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(state, null, 2), { mode: 0o600 });
  try {
    fs.chmodSync(STORE_PATH, 0o600);
  } catch (err) {
    // Ignore chmod errors on file systems that do not support it.
  }
}

function isConfigured(id, provider) {
  if (!provider) return false;

  if (id === 'vapi') {
    return Boolean(provider.apiKey && provider.phoneNumberId && provider.assistantId && provider.apiBaseUrl);
  }
  if (id === 'retell') {
    return Boolean(provider.apiKey && provider.fromNumber && provider.agentId && provider.apiBaseUrl);
  }
  return Boolean(provider.apiKey && provider.apiBaseUrl && provider.phoneNumberId && provider.assistantId);
}

function maskKey(key) {
  if (!key) return '';
  return `••••${key.slice(-4)}`;
}

function publicState() {
  const state = loadState();
  const providers = {};

  PROVIDER_ORDER.forEach((id) => {
    const provider = state.providers[id];
    const { apiKey, ...rest } = provider;

    providers[id] = {
      ...rest,
      id,
      apiKeyHint: maskKey(apiKey),
      configured: isConfigured(id, provider)
    };
  });

  return {
    active: state.active,
    providers,
    assistantName: baseConfig.assistantName || 'Angelina',
    transferNumber: baseConfig.transferNumber || ''
  };
}

function updateProvider(id, values = {}) {
  if (!ALLOWED_FIELDS[id]) {
    throw new Error('Unknown provider.');
  }

  const state = loadState();
  const provider = state.providers[id];

  ALLOWED_FIELDS[id].forEach((field) => {
    if (!(field in values)) return;

    const value = typeof values[field] === 'string' ? values[field].trim() : '';

    // An empty API key means "keep the existing key".
    if (field === 'apiKey' && value === '') return;

    if (value === '' && field !== 'name') {
      provider[field] = '';
      return;
    }

    if (value !== '') {
      provider[field] = value;
    }
  });

  saveState(state);
  return publicState();
}

function setActiveProvider(id) {
  if (!ALLOWED_FIELDS[id]) {
    throw new Error('Unknown provider.');
  }

  const state = loadState();

  if (!isConfigured(id, state.providers[id])) {
    throw new Error('Add the required credentials for this provider before using it.');
  }

  state.active = id;
  saveState(state);
  return publicState();
}

function getActiveConfig() {
  const state = loadState();
  return { id: state.active, ...state.providers[state.active] };
}

module.exports = {
  publicState,
  updateProvider,
  setActiveProvider,
  getActiveConfig,
  isConfigured
};
