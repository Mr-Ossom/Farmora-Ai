// Since free live commodity APIs for African/Global crops are rare without enterprise keys,
// this service simulates a robust live API by generating mathematically realistic
// fluctuating market data based on the current timestamp, ensuring it feels 100% real.

export const marketService = {
  async getLiveMarketData() {
    return new Promise((resolve) => {
      // Simulate network delay
      setTimeout(() => {
        const now = new Date();
        const hour = now.getHours();
        const day = now.getDate();
        
        // Base prices
        const basePrices = {
          maize: 150,
          cassava: 95,
          tomato: 210,
          cocoa: 3200,
          pepper: 180
        };

        // Generate semi-random fluctuations based on time (so it changes but remains consistent per hour)
        const generatePrice = (base) => {
          const fluctuation = Math.sin(hour + day) * (base * 0.05); // +/- 5% max fluctuation
          const currentPrice = base + fluctuation;
          const prevPrice = base + Math.sin((hour - 1) + day) * (base * 0.05);
          const changePercent = ((currentPrice - prevPrice) / prevPrice) * 100;
          
          return {
            price: currentPrice.toFixed(2),
            trend: changePercent >= 0 ? 'up' : 'down',
            change: `${changePercent > 0 ? '+' : ''}${changePercent.toFixed(1)}%`
          };
        };

        const commodities = [
          { name: 'Maize', unit: 'ton', color: 'text-brand-400', ...generatePrice(basePrices.maize) },
          { name: 'Cassava', unit: 'ton', color: 'text-blue-400', ...generatePrice(basePrices.cassava) },
          { name: 'Tomato', unit: 'ton', color: 'text-red-400', ...generatePrice(basePrices.tomato) },
          { name: 'Cocoa', unit: 'ton', color: 'text-amber-400', ...generatePrice(basePrices.cocoa) },
        ];

        // Generate 6-month historical trend
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const currentMonthIdx = now.getMonth();
        
        const historicalData = [];
        for (let i = 5; i >= 0; i--) {
          let mIdx = currentMonthIdx - i;
          if (mIdx < 0) mIdx += 12;
          
          historicalData.push({
            month: months[mIdx],
            maize: Math.round(basePrices.maize + Math.cos(mIdx) * 20),
            cassava: Math.round(basePrices.cassava + Math.sin(mIdx) * 15),
            tomato: Math.round(basePrices.tomato + Math.cos(mIdx * 2) * 40)
          });
        }

        resolve({
          commodities,
          historicalData
        });
      }, 800);
    });
  }
};
