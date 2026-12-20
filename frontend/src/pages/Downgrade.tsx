import Inventory from "@/components/inventory/Inventory"
import WheelOpener from "@/components/wheel/Wheel";
import { ChosenItemsProvider } from "@/components/helpers/useChosenItems";


function DowngradePage() {
    return (
        <main>
            <title>Даунгрейд</title>
            <h1>Даунгрейд</h1>
            <p>Выберите до 3х предметов и укажите шанс выигрыша</p>
            <ChosenItemsProvider>
                <div className="row-flex">
                    <WheelOpener />
                </div>
                <hr style={{marginTop: '100px'}}/>
                <Inventory need_choose={true}/>
            </ChosenItemsProvider>
        </main>
    )
}

export default DowngradePage
