import { render, screen, waitFor } from '@testing-library/react';
import App from './App';

const jsonResponse = (body) =>
  Promise.resolve({ ok: true, json: () => Promise.resolve(body) });

beforeEach(() => {
  global.fetch = jest.fn((url) => {
    if (String(url).startsWith('/api/providers')) {
      return jsonResponse({
        active: 'vapi',
        assistantName: 'Angelina',
        transferNumber: '',
        providers: { vapi: { name: 'Vapi', configured: false } }
      });
    }
    if (String(url).startsWith('/api/crm/contacts')) {
      return jsonResponse({
        success: true,
        contacts: [],
        stats: { total: 0, due: 0, confirmed: 0, callsLogged: 0 },
        hubspot: { connected: false }
      });
    }
    return jsonResponse({});
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('renders the workspace shell', async () => {
  render(<App />);
  expect(screen.getByRole('button', { name: /call control home/i })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /workspace navigation/i })).toBeInTheDocument();
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
});
