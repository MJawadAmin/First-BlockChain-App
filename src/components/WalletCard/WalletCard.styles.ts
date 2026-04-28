/**
 * WalletCard Component Styles
 */

export const styles = {
  card: {
    backgroundColor: 'white',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'box-shadow 0.3s ease',
  },
  cardHover: {
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  chainName: {
    fontSize: '18px',
    fontWeight: 'bold' as const,
    color: '#333',
  },
  chainBadge: {
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '500' as const,
  },
  ethereumBadge: {
    backgroundColor: '#e8f4f8',
    color: '#0066cc',
  },
  seiBadge: {
    backgroundColor: '#f0e8f8',
    color: '#6633cc',
  },
  solanaBadge: {
    backgroundColor: '#e8f8e8',
    color: '#33aa33',
  },
  addressContainer: {
    marginBottom: '12px',
  },
  label: {
    fontSize: '12px',
    color: '#666',
    marginBottom: '4px',
    fontWeight: '500' as const,
  },
  address: {
    fontFamily: 'monospace',
    fontSize: '14px',
    color: '#333',
    wordBreak: 'break-all' as const,
    backgroundColor: '#f9f9f9',
    padding: '8px',
    borderRadius: '4px',
    border: '1px solid #e0e0e0',
  },
  actions: {
    display: 'flex',
    gap: '8px',
    marginTop: '12px',
  },
  button: {
    flex: 1,
    padding: '8px 12px',
    backgroundColor: '#007AFF',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '14px',
    cursor: 'pointer',
    fontWeight: '500' as const,
    transition: 'background-color 0.3s ease',
  },
  copyButton: {
    backgroundColor: '#28a745',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
};
