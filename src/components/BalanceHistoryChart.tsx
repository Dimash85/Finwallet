import React, { useMemo, useState, useCallback } from 'react';
import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import { useWallet } from '@storage/wallet';
import { useTheme } from '@theme';
import { VictoryChart, VictoryLine, VictoryAxis, VictoryArea, VictoryTheme } from 'victory-native';
import Svg, { Defs, LinearGradient, Stop } from 'react-native-svg';

interface Point { x: Date; y: number; }

function aggregateDaily() {
  // Access wallet snapshot directly via hook to avoid passing props around
  return null;
}

export default function BalanceHistoryChart() {
  const { transactions } = useWallet();
  const { theme } = useTheme();
  const [containerWidth, setContainerWidth] = useState(0);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setContainerWidth(e.nativeEvent.layout.width);
  }, []);

  const data: Point[] = useMemo(() => {
    if (!transactions.length) return [];
    const txs = [...transactions].sort((a,b) => a.time - b.time);
    let running = 0;
    const dailyMap = new Map<string, number>();
    for (const t of txs) {
      if (t.type === 'deposit') running += t.amount;
      else if (t.type === 'withdraw' || t.type === 'transfer') running -= t.amount;
      const d = new Date(t.time);
      const key = d.toISOString().slice(0,10); // YYYY-MM-DD
      dailyMap.set(key, running);
    }
    // Convert to points sorted by date ascending
    return Array.from(dailyMap.entries()).map(([key, val]) => ({ x: new Date(key), y: val }));
  }, [transactions]);

  if (!data.length) {
    return (
      <View style={[styles.placeholder, { backgroundColor: theme.colors.card }]}> 
        <Text style={[styles.placeholderText, { color: theme.colors.textSecondary }]}>Недостаточно данных для графика</Text>
      </View>
    );
  }

  const innerPaddingH = 32; // paddingHorizontal total inside chart card
  const chartWidth = Math.max(280, Math.floor(containerWidth - innerPaddingH));
  const chartHeight = 220;

  return (
    <View style={[styles.wrap, { backgroundColor: theme.colors.card }] } onLayout={onLayout}>
      <Text style={[styles.title, { color: theme.colors.textPrimary }]}>Динамика баланса</Text>
      <Svg style={{ width: chartWidth, height: chartHeight }}>
        <Defs>
          <LinearGradient id="balanceGradient" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor="#22D3EE" stopOpacity={0.5} />
            <Stop offset="80%" stopColor="#22D3EE" stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <VictoryChart
          theme={VictoryTheme.material}
          width={chartWidth}
          height={chartHeight}
          padding={{ top: 20, bottom: 50, left: 50, right: 20 }}
          scale={{ x: 'time' }}
          domainPadding={{ y: [20, 20] }}
          standalone={false}
        >
          <VictoryAxis
            style={{
              axis: { stroke: '#1E293B' },
              tickLabels: { fill: '#94A3B8', fontSize: 10, padding: 6 }
            }}
            tickFormat={(d: Date) => `${d.getDate()}.${d.getMonth()+1}`}
          />
          <VictoryAxis
            dependentAxis
            style={{
              axis: { stroke: '#1E293B' },
              grid: { stroke: '#1E293B', strokeDasharray: '4,4', opacity: 0.3 },
              tickLabels: { fill: '#64748B', fontSize: 10, padding: 4 }
            }}
          />
          <VictoryArea
            data={data}
            interpolation="monotoneX"
            style={{ data: { fill: 'url(#balanceGradient)', strokeWidth: 0 } }}
          />
          <VictoryLine
            data={data}
            interpolation="monotoneX"
            style={{ data: { stroke: '#22D3EE', strokeWidth: 3 } }}
          />
        </VictoryChart>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 10 },
    shadowRadius: 16,
    elevation: 10
  },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  placeholder: {
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20
  },
  placeholderText: { fontSize: 13 }
});
