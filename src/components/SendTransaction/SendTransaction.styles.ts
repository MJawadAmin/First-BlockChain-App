/**
 * SendTransaction Component Styles
 */

export const styles = {
  container: {
    backgroundColor: 'white',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '20px',
    maxWidth: '500px',
    margin: '0 auto',
  },
  header: {
    fontSize: '20px',
    fontWeight: 'bold' as const,
    color: '#333',
    marginBottom: '16px',
  },
  formGroup: {
    marginBottom: '16px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500' as const,
    color: '#333',
    marginBottom: '6px',
  },
  input: {
    width: '100%',
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    boxSizing: 'border-box' as const,
    fontFamily: 'monospace',
  },
  select: {
    width: '100%',
    padding: '10px',
    fontSize: '14px',
    border: '1px solid #e0e0e0',
    borderRadius: '6px',
    boxSizing: 'border-box' as const,
  },
  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#007AFF',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '500' as const,
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  error: {
    backgroundColor: '#ffebee',
    color: '#c62828',
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid #ef5350',
    marginBottom: '16px',
  },
  success: {
    backgroundColor: '#e8f5e9',
    color: '#2e7d32',
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid #66bb6a',
    marginBottom: '16px',
  },
  txHash: {
    fontFamily: 'monospace',
    fontSize: '12px',
    wordBreak: 'break-all' as const,
    marginTop: '8px',
  },
  loading: {
    fontSize: '14px',
    color: '#666',
    fontStyle: 'italic' as const,
  },
};
