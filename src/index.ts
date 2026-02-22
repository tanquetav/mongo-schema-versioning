import { DatabaseContactRepository } from "./databaseContactRepository"

async function work() {
    const contactRepository = new DatabaseContactRepository({});
    const lst = await contactRepository.listAll({match:{}})
    console.log(lst)
}

work().then(console.log)

