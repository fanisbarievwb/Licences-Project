export default async function handler(req, res) {
    // Получаем ID сотрудника из параметров запроса (например: ?id=101)
    const { id } = req.query;

    if (!id) {
        return res.status(400).json({ error: 'ID сотрудника обязателен' });
    }

    // Эти переменные берутся из настроек Environment Variables в панели Vercel
    const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;
    const API_KEY = process.env.GOOGLE_API_KEY;
    const RANGE = 'Лист1!A:B'; // Укажите точное имя вашего листа в Google Таблице

    const url = `https://googleapis.com{SPREADSHEET_ID}/values/${RANGE}?key=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        // Проверяем, вернула ли Google Таблица массив данных
        if (!data.values || data.values.length === 0) {
            return res.status(500).json({ error: 'Таблица пуста или к ней нет доступа' });
        }

        // Ищем строку, где первый элемент (ID) совпадает с введенным пользователем
        const row = data.values.find(r => r && r[0] && r[0].toString().trim() === id.trim());

        if (row) {
            // Если нашли строку, возвращаем ID и статус (вторая колонка)
            return res.status(200).json({ 
                id: row[0], 
                status: row[1] || 'Статус не указан' 
            });
        } else {
            // Если совпадений нет
            return res.status(404).json({ error: 'Сотрудник с таким ID не найден' });
        }
    } catch (error) {
        return res.status(500).json({ error: 'Внутренняя ошибка сервера при запросе к Google' });
    }
}
