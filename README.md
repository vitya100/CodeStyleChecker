# CodeStyleChecker

**CodeStyleChecker** — расширение для Visual Studio Code, предназначенное для проверки соблюдения стилей именования идентификаторов в исходном коде.

## Возможности

- Анализ текущего открытого файла.
- Поиск объявлений переменных, констант, функций и классов.
- Проверка имён на соответствие выбранному стилю.
- Поддержка трёх стилей именования:
  - CamelCase
  - snake_case
  - SCREAMING_SNAKE_CASE
- Отдельное правило именования констант — SCREAMING_SNAKE_CASE.
- Подсветка неправильных имён в редакторе.
- Отображение результатов проверки в панели Problems.

## Использование

1. Откройте файл с исходным кодом в Visual Studio Code.
2. Откройте Command Palette сочетанием `Ctrl + Shift + P`.
3. Выполните команду `CodeStyleChecker: Select Naming Style`.
4. Выберите нужный стиль именования.
5. Запустите проверку сочетанием `Ctrl + Alt + C`.
6. Посмотрите найденные нарушения в панели Problems (`Ctrl + Shift + M`).

## Команды

| Команда | Назначение |
|---|---|
| CodeStyleChecker: Select Naming Style | Выбор стиля именования |
| CodeStyleChecker: Check Current File | Проверка текущего файла |

## Горячая клавиша

`Ctrl + Alt + C` — запуск проверки текущего открытого файла.

## Технологии

- Visual Studio Code Extension API
- TypeScript
- TypeScript Compiler API