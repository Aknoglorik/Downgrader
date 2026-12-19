import Inventory from "@/components/inventory/Inventory"
import WheelOpener from "@/components/wheel/Wheel";
import { ChosenItemsProvider } from "@/components/helpers/useChosenItems";


function DowngradePage() {
    return (
        <main>
            <title>Даунгрейд</title>
            <h1>Даунгрейд</h1>
            <ChosenItemsProvider>
                <div className="row-flex">
                    <div>
                        КОЛЕСО ФОРТУНЫ
                    </div>
                    <WheelOpener />
                    <div>
                        {/* <Item name='Результат'/> */}
                    </div>
                </div>
                <hr />
                <Inventory need_choose={true}/>
            </ChosenItemsProvider>
        </main>
    )
}

export default DowngradePage
