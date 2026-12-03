import {createProduct, getSellerProduct} from "../services/product.api"
import { useDispatch } from "react-redux"
import { useCallback } from "react"
import { setSellerProducts } from "../state/product.slice"

export const useProduct = () =>{

    const dispatch = useDispatch();

    const handleCreateProduct = useCallback(async (formData) => {
        const data = await createProduct(formData)

        return data.product
    }, [])

    const handleGetSellerProduct = useCallback(async () => {
        const data = await getSellerProduct()
        dispatch(setSellerProducts(data.products))
        
        return data.products
    }, [dispatch])

    return {handleCreateProduct, handleGetSellerProduct}
}