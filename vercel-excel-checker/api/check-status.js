export default async function handler(req, res) {
    const { id } = req.query;

    if (!id) {
        return res.status(400).json({ error: 'ID сотрудника обязателен' });
    }

    // Берутся из переменных окружения Vercel
    const SPREADSHEET_ID = process.env.GOOGLE_SPREADSHEET_ID;
    const API_KEY = process.env.GOOGLE_API_KEY;
    const RANGE = 'Лист1!A:B'; // Измените название листа, если оно другое

    const url = `https://googleapis.com{SPREADSHEET_ID}/values/${RANGE}?key=${API_KEY}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!data.values) {
            return res.status(500).json({ error: 'Не удалось получить данные из таблицы' });
        }

        // Поиск строки с нужным ID (пропускаем заголовок, если надо)
        const row = data.values.find(r => r[0] && r[0].toString().trim() === id.trim());

        if (row) {
            return res.status(200).json({ id: row[0], status: row[1] || 'Статус не указан' });
        } else {
            return res.status(404).json({ error: 'Сотрудник с таким ID не найден' });
        }
    } catch (error) {
        return res.status(500).json({ error: 'Внутренняя ошибка сервера' });
    }
}