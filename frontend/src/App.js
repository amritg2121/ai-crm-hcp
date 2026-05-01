import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store/store';
import FormPanel from './components/FormPanel';
import ChatPanel from './components/ChatPanel';

function App() {
  return (
    <Provider store={store}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: '100vh', margin: 0, boxSizing: 'border-box' }}>
        <FormPanel />
        <ChatPanel />
      </div>
    </Provider>
  );
}

export default App;