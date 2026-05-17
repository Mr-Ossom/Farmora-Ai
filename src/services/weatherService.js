import axios from 'axios';

export const weatherService = {
  async getLiveWeather(latitude, longitude) {
    try {
      // Using Open-Meteo, a free API that doesn't require keys
      const response = await axios.get(`https://api.open-meteo.com/v1/forecast`, {
        params: {
          latitude,
          longitude,
          current: 'temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m',
          daily: 'precipitation_sum',
          timezone: 'auto',
          forecast_days: 7
        }
      });
      
      const { current, daily } = response.data;
      
      // Map daily forecast to our chart format
      const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const forecastData = daily.time.map((timeStr, index) => {
        const date = new Date(timeStr);
        return {
          day: index === 0 ? 'Today' : daysOfWeek[date.getDay()],
          amount: daily.precipitation_sum[index] || 0
        };
      });

      return {
        current: {
          temp: current.temperature_2m,
          humidity: current.relative_humidity_2m,
          windSpeed: current.wind_speed_10m,
          precipitation: current.precipitation
        },
        forecast: forecastData
      };
    } catch (error) {
      console.error("Error fetching weather:", error);
      throw error;
    }
  }
};
