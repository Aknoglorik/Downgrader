import Inventory from "@/components/inventory/Inventory"
import Item from "@/components/inventory/Item"

function DowngradePage() {

    return (
        <main>
            <title>Даунгрейд</title>
            <h1>Даунгрейд</h1>
            <div className="row-flex">
                <div className="item_selector">
                    <Item name='+'/>
                    <Item name='+'/>
                    <Item name='+'/>
                </div>
                <div>
                    КОЛЕСО ФОРТУНЫ
                </div>
                <div>
                    <Item name='Результат'/>
                </div>
            </div>
            <hr />
            <Inventory />
        </main>
    )
}

export default DowngradePage
