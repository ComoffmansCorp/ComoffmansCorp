![comoffmans · Backend Engineer · Самара, UTC+4](assets/intro.png)

**Привет, я comoffmans.** Живу в Самаре, работаю **E3 / Middle Backend Engineer в Авито**.

Пишу на Go. В свободное время делаю маркетплейс бытовых услуг и игру про автоматизацию фабрики. В обоих проектах мне особенно интересно, что происходит, когда два события совпадают по времени.

[Почта](mailto:comoffmans@gmail.com) &nbsp;·&nbsp; [Репозитории](https://github.com/ComoffmansCorp?tab=repositories) &nbsp;·&nbsp; [Играть ↗](https://comoffmanscorp.github.io/orebound/)

## Личные проекты

[![Мастерская · Маркетплейс бытовых услуг · Go, PostgreSQL, Vue и Kotlin](assets/workshop.png)](https://github.com/ComoffmansCorp/consumer-maintenance-system)

**[Мастерская](https://github.com/ComoffmansCorp/consumer-maintenance-system)** — мой дипломный проект. Заказчик публикует задачу на сайте, мастер отвечает с телефона. Они договариваются о цене, общаются в чате и видят один и тот же заказ.

Если заказчик одновременно выберет разных мастеров в двух вкладках, пройдёт только один запрос. Для этого я [проверяю статус заявки прямо в UPDATE](https://github.com/ComoffmansCorp/consumer-maintenance-system/blob/main/sql/request/requests.sql) и сохраняю выбор мастера и историю заказа в одной транзакции.

[Go API](https://github.com/ComoffmansCorp/consumer-maintenance-system/blob/main/internal/request/service.go) &nbsp;·&nbsp; [WebSocket-чат](https://github.com/ComoffmansCorp/consumer-maintenance-system/blob/main/internal/chat/hub.go) &nbsp;·&nbsp; [Android](https://github.com/ComoffmansCorp/android-customer)

[![OREBOUND · Трёхмерная игра об автоматизации фабрики · JavaScript, Three.js и WebGL 2](assets/orebound.png)](https://comoffmanscorp.github.io/orebound/)

**[OREBOUND](https://github.com/ComoffmansCorp/orebound)** — моя браузерная игра. Начинаешь с добычи руды на далёком спутнике, соединяешь станки конвейерами и постепенно строишь завод, который может собрать ракету.

Если две детали одновременно подъезжают к слиянию конвейеров, игра пропускает их по очереди. После каждой передачи приоритет меняется, поэтому одна линия не блокирует другую. Эту логику можно проверить без запуска 3D-сцены.

[Играть ↗](https://comoffmanscorp.github.io/orebound/) &nbsp;·&nbsp; [Симуляция](https://github.com/ComoffmansCorp/orebound/blob/main/js/sim.js) &nbsp;·&nbsp; [Графика](https://github.com/ComoffmansCorp/orebound/blob/main/js/view.js)

---

**Мой стек** &nbsp; `Go` `PostgreSQL` `Redis` `Docker` `Prometheus` `Grafana`

Есть вопрос по коду или идея для проекта? [comoffmans@gmail.com](mailto:comoffmans@gmail.com)
