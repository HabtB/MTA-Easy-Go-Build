import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { 
  Card, 
  Title, 
  Text, 
  Button, 
  TextInput,
  List,
  Divider,
  ActivityIndicator,
  Chip
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.1.134:3000/api/v1';

const PaymentsScreen = ({ navigation }) => {
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [paymentMethods, setPaymentMethods] = useState([]);

  useEffect(() => {
    loadPaymentData();
  }, []);

  const loadPaymentData = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) return;

      // Load balance
      const balanceResponse = await axios.get(`${API_BASE_URL}/payments/balance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBalance(balanceResponse.data.balance || 0);

      // Load transaction history
      const historyResponse = await axios.get(`${API_BASE_URL}/payments/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(historyResponse.data.transactions || []);

      // Load payment methods
      const methodsResponse = await axios.get(`${API_BASE_URL}/payments/methods`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPaymentMethods(methodsResponse.data.methods || []);

    } catch (error) {
      console.error('Error loading payment data:', error);
      Alert.alert('Error', 'Failed to load payment information');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFunds = async () => {
    const fundAmount = parseFloat(amount);
    
    if (!fundAmount || fundAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (fundAmount > 100) {
      Alert.alert('Error', 'Maximum add amount is $100');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      const response = await axios.post(
        `${API_BASE_URL}/payments/add-funds`,
        { 
          amount: fundAmount,
          paymentMethodId: 'default_card' // In real app, user would select
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setBalance(response.data.newBalance);
        setAmount('');
        Alert.alert('Success', `$${fundAmount.toFixed(2)} added to your OMNY wallet!`);
        loadPaymentData(); // Refresh data
      }
    } catch (error) {
      console.error('Error adding funds:', error);
      const message = error.response?.data?.message || 'Failed to add funds';
      Alert.alert('Payment Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handlePayFare = async (fareType = 'subway') => {
    const fareAmount = fareType === 'subway' ? 2.90 : 2.75; // NYC MTA fares
    
    if (balance < fareAmount) {
      Alert.alert(
        'Insufficient Balance',
        `You need $${fareAmount.toFixed(2)} but only have $${balance.toFixed(2)}. Would you like to add funds?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Add Funds', onPress: () => setAmount(fareAmount.toString()) }
        ]
      );
      return;
    }

    Alert.alert(
      'Pay Fare',
      `Pay $${fareAmount.toFixed(2)} for ${fareType} ride?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Pay',
          onPress: async () => {
            setLoading(true);
            try {
              const token = await AsyncStorage.getItem('token');
              const response = await axios.post(
                `${API_BASE_URL}/payments/pay-fare`,
                { fareType, amount: fareAmount },
                { headers: { Authorization: `Bearer ${token}` } }
              );

              if (response.data.success) {
                setBalance(response.data.newBalance);
                Alert.alert('Payment Successful', `Fare paid! Remaining balance: $${response.data.newBalance.toFixed(2)}`);
                loadPaymentData(); // Refresh data
              }
            } catch (error) {
              console.error('Error paying fare:', error);
              Alert.alert('Payment Error', 'Failed to process payment');
            } finally {
              setLoading(false);
            }
          }
        }
      ]
    );
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'fare_payment':
        return 'train';
      case 'add_funds':
        return 'plus-circle';
      case 'refund':
        return 'arrow-left-circle';
      default:
        return 'cash';
    }
  };

  const getTransactionColor = (type) => {
    switch (type) {
      case 'fare_payment':
        return '#dc2626';
      case 'add_funds':
        return '#059669';
      case 'refund':
        return '#0891b2';
      default:
        return '#6b7280';
    }
  };

  const formatTransactionAmount = (amount, type) => {
    const prefix = type === 'fare_payment' ? '-' : '+';
    return `${prefix}$${Math.abs(amount).toFixed(2)}`;
  };

  return (
    <ScrollView style={styles.container}>
      {/* Balance Card */}
      <Card style={styles.balanceCard}>
        <Card.Content style={styles.balanceContent}>
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceLabel}>OMNY Wallet Balance</Text>
            <Chip icon="contactless-payment" style={styles.omnyChip}>
              OMNY
            </Chip>
          </View>
          <Text style={styles.balanceAmount}>${balance.toFixed(2)}</Text>
          <Text style={styles.balanceSubtext}>
            {balance >= 2.90 ? 'Ready for your next ride!' : 'Add funds to ride'}
          </Text>
        </Card.Content>
      </Card>

      {/* Quick Actions */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>Quick Actions</Title>
          
          <View style={styles.quickActions}>
            <Button
              mode="contained"
              onPress={() => handlePayFare('subway')}
              style={styles.fareButton}
              contentStyle={styles.buttonContent}
              icon="train"
              disabled={loading}
            >
              Pay Subway Fare
              {'\n'}$2.90
            </Button>
            
            <Button
              mode="contained"
              onPress={() => handlePayFare('bus')}
              style={styles.fareButton}
              contentStyle={styles.buttonContent}
              icon="bus"
              disabled={loading}
            >
              Pay Bus Fare
              {'\n'}$2.75
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* Add Funds */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>💳 Add Funds</Title>
          
          <View style={styles.addFundsContainer}>
            <TextInput
              label="Amount ($)"
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              style={styles.amountInput}
              left={<TextInput.Icon icon="currency-usd" />}
              placeholder="0.00"
            />
            
            <Button
              mode="contained"
              onPress={handleAddFunds}
              loading={loading}
              disabled={loading || !amount}
              style={styles.addFundsButton}
              contentStyle={styles.buttonContent}
              icon="plus"
            >
              Add Funds
            </Button>
          </View>

          <View style={styles.quickAmounts}>
            <Text style={styles.quickAmountsLabel}>Quick amounts:</Text>
            <View style={styles.quickAmountButtons}>
              {['10', '20', '50'].map((quickAmount) => (
                <Button
                  key={quickAmount}
                  mode="outlined"
                  onPress={() => setAmount(quickAmount)}
                  style={styles.quickAmountButton}
                  compact
                >
                  ${quickAmount}
                </Button>
              ))}
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Transaction History */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>📊 Recent Transactions</Title>
          
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#059669" />
              <Text style={styles.loadingText}>Loading transactions...</Text>
            </View>
          ) : transactions.length > 0 ? (
            transactions.slice(0, 10).map((transaction, index) => (
              <View key={transaction.id || index}>
                <List.Item
                  title={transaction.description || 'Transaction'}
                  description={new Date(transaction.createdAt || Date.now()).toLocaleDateString()}
                  left={(props) => (
                    <List.Icon 
                      {...props} 
                      icon={getTransactionIcon(transaction.type)}
                      color={getTransactionColor(transaction.type)}
                    />
                  )}
                  right={() => (
                    <Text style={[
                      styles.transactionAmount,
                      { color: getTransactionColor(transaction.type) }
                    ]}>
                      {formatTransactionAmount(transaction.amount, transaction.type)}
                    </Text>
                  )}
                />
                {index < transactions.length - 1 && <Divider />}
              </View>
            ))
          ) : (
            <Text style={styles.noTransactionsText}>
              No transactions yet. Your payment history will appear here.
            </Text>
          )}

          {transactions.length > 10 && (
            <Button
              mode="text"
              onPress={() => Alert.alert('Full History', 'Full transaction history feature coming soon!')}
              style={styles.viewAllButton}
            >
              View All Transactions
            </Button>
          )}
        </Card.Content>
      </Card>

      {/* Payment Methods */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>💳 Payment Methods</Title>
          
          <List.Item
            title="Credit Card ending in 1234"
            description="Expires 12/25"
            left={(props) => <List.Icon {...props} icon="credit-card" />}
            right={(props) => (
              <Chip {...props} style={styles.defaultChip}>
                Default
              </Chip>
            )}
          />
          
          <Button
            mode="outlined"
            onPress={() => Alert.alert('Add Payment Method', 'Payment method management coming soon!')}
            style={styles.addMethodButton}
            icon="plus"
          >
            Add Payment Method
          </Button>
        </Card.Content>
      </Card>

      {/* OMNY Info */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.cardTitle}>ℹ️ About OMNY</Title>
          <Text style={styles.infoText}>
            OMNY (One Metro New York) is the MTA's contactless payment system. 
            Use your phone, smartwatch, or contactless card to pay your fare.
          </Text>
          <Button
            mode="text"
            onPress={() => Alert.alert('OMNY Info', 'Learn more about OMNY at omny.info')}
            style={styles.learnMoreButton}
            icon="open-in-new"
          >
            Learn More
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  balanceCard: {
    margin: 16,
    elevation: 4,
    borderRadius: 12,
    backgroundColor: '#1e293b',
  },
  balanceContent: {
    padding: 24,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#cbd5e1',
    fontWeight: '500',
  },
  omnyChip: {
    backgroundColor: '#059669',
  },
  balanceAmount: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  balanceSubtext: {
    fontSize: 14,
    color: '#94a3b8',
  },
  card: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
    borderRadius: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  fareButton: {
    flex: 0.48,
    backgroundColor: '#059669',
  },
  buttonContent: {
    paddingVertical: 12,
  },
  addFundsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  amountInput: {
    flex: 1,
    marginRight: 12,
    backgroundColor: '#ffffff',
  },
  addFundsButton: {
    backgroundColor: '#059669',
  },
  quickAmounts: {
    marginTop: 8,
  },
  quickAmountsLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  quickAmountButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickAmountButton: {
    borderColor: '#059669',
    minWidth: 60,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6b7280',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  noTransactionsText: {
    textAlign: 'center',
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 16,
  },
  viewAllButton: {
    alignSelf: 'center',
    marginTop: 12,
  },
  defaultChip: {
    backgroundColor: '#dcfce7',
  },
  addMethodButton: {
    marginTop: 12,
    borderColor: '#059669',
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  learnMoreButton: {
    alignSelf: 'flex-start',
  },
});

export default PaymentsScreen;
