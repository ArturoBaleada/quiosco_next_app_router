"use client"

import { useStore } from "@/src/store"
import ProductDetails from "./ProductDetails"
import { useMemo, useState } from "react"
import { formatCurrencry } from "@/src/utils"
import { createOrder } from "@/actions/create-order-action"
import { OrderSchema } from "@/src/schema"
import { toast } from "react-toastify"

export default function OrderSummary() {
  const order = useStore((state) => state.order)
  const clearOrder = useStore((state) => state.clearOrder)
  const total = useMemo(() => order.reduce((total, item) => total + (item.quantity * item.price), 0), [order])
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleCreateOrder = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name'),
      total,
      order
    }

    const result = OrderSchema.safeParse(data)
    if (!result.success) {
      result.error.issues.forEach((issue) => toast.error(issue.message))
      setIsSubmitting(false)
      return
    }

    const response = await createOrder(data)
    if (response?.errors) {
      response.errors.forEach((issue) => toast.error(issue.message))
      setIsSubmitting(false)
      return
    }

    toast.success('Pedido Realizado Correctamente')
    clearOrder()
    setIsSubmitting(false)
  }

  return (
    <aside className="lg:h-screen lg:overflow-y-scroll md:w-64 lg:w-96 p-5">
      <h1 className="text-4xl text-center font-black">Mi Pedido</h1>

      {order.length === 0 ? (
        <p className="text-center my-10">El pedido está vacío</p>
      ) : (
        <div className="mt-5">
          {order.map(item => (
            <ProductDetails key={item.id} item={item} />
          ))}
          <p className="text-2xl mt-20 text-center">
            Total a pagar: <span className="font-bold">{formatCurrencry(total)}</span>
          </p>
          <form onSubmit={handleCreateOrder} className="w-full mt-10 space-y-5">
            <input
              type="text"
              placeholder="Tu Nombre"
              className="bg-white border border-gray-100 p-2 w-full"
              name="name"
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className={`py-2 rounded uppercase text-white w-full text-center font-bold transition-all 
                ${isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-black cursor-pointer'}`}
            >
              {isSubmitting ? 'Enviando...' : 'Enviar Pedido'}
            </button>
          </form>
        </div>
      )}
    </aside>
  )
}