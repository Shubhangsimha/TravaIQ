import { detectCountry, calculateTripCost, formatLocalCurrency } from './PricingService';

describe('PricingService', () => {
  describe('detectCountry', () => {
    test('should detect Japan from Tokyo', () => {
      expect(detectCountry('Tokyo, Japan')).toBe('Japan');
      expect(detectCountry('tokyo')).toBe('Japan');
      expect(detectCountry('Osaka')).toBe('Japan');
    });

    test('should detect Thailand from Bangkok', () => {
      expect(detectCountry('Bangkok, Thailand')).toBe('Thailand');
      expect(detectCountry('Phuket')).toBe('Thailand');
    });

    test('should detect UK from London', () => {
      expect(detectCountry('London, UK')).toBe('United Kingdom');
      expect(detectCountry('Manchester')).toBe('United Kingdom');
    });

    test('should fallback to US for unknown locations', () => {
      expect(detectCountry('Unknown City')).toBe('United States');
      expect(detectCountry('')).toBe('United States');
      expect(detectCountry(null)).toBe('United States');
    });
  });

  describe('calculateTripCost', () => {
    test('should calculate correct cost for Tokyo trip', () => {
      const result = calculateTripCost('Tokyo', 'Moderate', 'Couple', '5');
      
      expect(result.country).toBe('Japan');
      expect(result.currency).toBe('JPY');
      expect(result.symbol).toBe('¥');
      expect(result.groupSize).toBe(2);
      expect(result.days).toBe(5);
      expect(result.total).toBeGreaterThan(0);
      expect(result.perPerson).toBe(result.total / 2);
      expect(result.perDay).toBe(result.total / 5);
    });

    test('should calculate different costs for different budget levels', () => {
      const economy = calculateTripCost('Paris', 'Economy', 'Solo', '3');
      const luxury = calculateTripCost('Paris', 'Luxury', 'Solo', '3');
      
      expect(luxury.total).toBeGreaterThan(economy.total);
      expect(economy.currency).toBe('EUR');
      expect(luxury.currency).toBe('EUR');
    });

    test('should scale cost by group size', () => {
      const solo = calculateTripCost('London', 'Moderate', 'Solo', '3');
      const family = calculateTripCost('London', 'Moderate', 'Family', '3');
      
      expect(family.total).toBeGreaterThan(solo.total);
      expect(family.groupSize).toBe(4);
      expect(solo.groupSize).toBe(1);
    });
  });

  describe('formatLocalCurrency', () => {
    test('should format currencies correctly', () => {
      expect(formatLocalCurrency(1000, 'USD', '$')).toBe('$1,000');
      expect(formatLocalCurrency(1000, 'EUR', '€')).toBe('€1,000');
      expect(formatLocalCurrency(1000, 'JPY', '¥')).toBe('¥1,000');
      expect(formatLocalCurrency(10000, 'JPY', '¥')).toBe('¥10,000');
    });

    test('should handle large numbers', () => {
      expect(formatLocalCurrency(1000000, 'USD', '$')).toBe('$1,000,000');
      expect(formatLocalCurrency(500000, 'JPY', '¥')).toBe('¥500,000');
    });
  });
});