localhost:8080/api/

4. `/login/`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
}

С СЕРВЕРА {
	new_user_id: int, -> На клиенте сохраняем LocalStorage
}
```

1. `/inventory/{user_id}`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
	Подрузуменвается user_id: int,
}

С СЕРВЕРА {
	skins: [object[skin_inctance_id]] < На сервре происходит сериализация из бдшки в json на фронт
}
```

4. `/cases/`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
}

С СЕРВЕРА {
	list: [object[case]],
}
```

4. `/case/{name}`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
	Подрузуменвается name: string,
}

С СЕРВЕРА {
	list: object[case],
}
```

2. `/open-case/`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
	how_many: int,
	case_type: string,
}

С СЕРВЕРА {
	skin_inctance_id: int,
}
```

3. `/open-downgrade/`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
	skin_ids: [int],
}

С СЕРВЕРА {
	result: string,
	skin_inctance_id?: int | None,
}
```

5. `/get-money-from-credite/`
```json
НА СЕРВЕР ЛЕТИТ ЗАПРОС {
	amount: int,
	PromoCode: string,
}

С СЕРВЕРА {
	result: string,
}
```
