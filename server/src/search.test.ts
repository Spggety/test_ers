import test from 'node:test';
import assert from 'node:assert/strict';
import { matchesEmployeeSearch } from './search';

test('matches a name from a single character', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'А'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'н'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Ж'), false);
});

test('matches a name from two characters', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Ан'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'См'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Жа'), false);
});

test('does not match an empty query', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', ''), false);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', '   '), false);
});

test('matches case-insensitive substrings and ignores repeated spaces', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'сМиРнОвА'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'анна   смирнова'), true);
});

test('tolerates one typo in queries of five or more characters', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Анна Смиирнова'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Анна Смернова'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Анна Смиронва'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Анна Смиронова'), true);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Смирон'), true);
  assert.equal(matchesEmployeeSearch('Елена Волкова', 'Елнеа'), true);
  assert.equal(matchesEmployeeSearch('Елена Волкова', 'Елен4'), true);
  assert.equal(matchesEmployeeSearch('Михаил Петров', 'Михал'), true);
});

test('does not correct typos in queries shorter than five characters', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Ана'), false);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Агна'), false);
  assert.equal(matchesEmployeeSearch('Елена Волкова', 'Ана'), false);
});

test('does not return unrelated names', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Мих'), false);
  assert.equal(matchesEmployeeSearch('Елена Волкова', 'Мих'), false);
  assert.equal(matchesEmployeeSearch('Елена Волкова', 'Оль'), false);
  assert.equal(matchesEmployeeSearch('Илья Соколов', 'Оль'), false);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Михаил'), false);
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Елена'), false);
  assert.equal(matchesEmployeeSearch('Елена Волкова', 'Ольга'), false);
});

test('rejects names with more than one typo', () => {
  assert.equal(matchesEmployeeSearch('Анна Смирнова', 'Ана Смирновв'), false);
});
