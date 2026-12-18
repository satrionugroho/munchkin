import { useQuery } from "@tanstack/react-query"
import { useAdminWebSocket } from "../../contexts/admin_socket"
import { useBoundStore } from "../../stores"
import { useNavigate, useParams } from "react-router"

import { getTranslation } from "../../utils"
import { Button, Card, Icon, List, Loading, Modal, Table, UserTier, UserVerifiedBadge } from '../../components'
import { useEffect, useState } from "react"
import { ListItemProps } from "../../interface"
import { TableNode } from "@table-library/react-table-library/types/table"

export default function UserDetail() {
  const [userItems, setUserItems] = useState<ListItemProps[]>([])
  const [subsItems, setSubsItems] = useState<any>([])
  const [tokenItems, setTokenItems] = useState<any>([])

  const params = useParams()
  const navigate = useNavigate()

  const languages = useBoundStore((state) => state.language)
  const sock = useAdminWebSocket()

  const { data, isPending, isError } = useQuery({
    queryKey: ['detail_user'],
    queryFn: async () => {
      return new Promise<any>((resolve, reject) => {
        sock.admin.push('detail_user', params).receive('ok', (msg: any) => {
          resolve(msg)
        }).receive('error', (msg: any) => {
          reject(msg)
        })
      })
    }
  })

  useEffect(() => {
    if (userItems.length === 0 && data) {
      const verified = data.verified_at && data.verified_at !== '' ? getTranslation(languages.general, "verified") : getTranslation(languages.general, "not_verified")

      setUserItems([
        { key: getTranslation(languages.general, "user_id"), value: data.id },
        { key: getTranslation(languages.general, "fullname"), value: `${data.firstname} ${data.lastname}` },
        { key: getTranslation(languages.general, "email_and_source"), value: `${data.email} (${data.email_source})` },
        { key: getTranslation(languages.general, "tier"), value: <UserTier product={data.current_subscription?.product} /> },
        { key: getTranslation(languages.general, "verified"), value: <UserVerifiedBadge text={verified} /> },
        { key: getTranslation(languages.general, "preferred_theme"), value: data.personalization?.theme },
        { key: getTranslation(languages.general, "portfolio_calculation_method"), value: data.personalization?.portfolio_calculation },
        { key: getTranslation(languages.general, "overview_tickers"), value: data.personalization?.overview_tickers }
      ])
    }

    if (subsItems.length === 0 && data && data.subscriptions.length > 0) {
      const subs = [
        { id: 'id', label: getTranslation(languages.general, "real_id"), renderCell: (item: any) => `${item.id.slice(0, 10)}...` },
        { id: 'tier', label: getTranslation(languages.general, "tier"), renderCell: (item: any) => item.tier },
        { id: 'name', label: getTranslation(languages.general, "name"), renderCell: (item: any) => item.product.name },
        {
          id: 'price', label: getTranslation(languages.general, "fee"), renderCell: (item: any) => {
            if (!item) return 'N/A'
            const fee = parseInt(item.product.price)

            if (fee === 0) return '-'
            return `${item.product.currency} ${fee}`
          }
        },
      ]
      setSubsItems(subs)
    }

    if (tokenItems.length === 0 && data) {
      const toks = [
        { id: 'id', label: getTranslation(languages.general, "real_id"), renderCell: (item: any) => `${item.id.slice(0, 10)}...` },
        { id: 'tier', label: getTranslation(languages.general, "tier"), renderCell: (item: any) => item.tier },
        { id: 'name', label: getTranslation(languages.general, "name"), renderCell: (item: any) => item.product.name },
      ]
      setTokenItems(toks)
    }

  }, [data])

  if (isPending) return (
    <Loading />
  )

  if (isError) return (
    <div>Error</div>
  )

  return (
    <div className="w-full">
      <div className="mb-4 flex items-center">
        <div className="mr-2 cursor-pointer hover:text-primary" onClick={() => navigate(-1)}>
          <Icon type="arrow-left" />
        </div>
        <h1 className="font-bold text-lg">{getTranslation(languages.general, "user_detail")}</h1>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="w-full">
          <Card title={getTranslation(languages.general, "user_information")}>
            <List items={userItems} />
          </Card>
        </div>

        <div className="w-full">
          <Card title={getTranslation(languages.general, "subscription_list")} actionPosition="top" actions={
            <Modal id="change_subscription_modal" buttonTitle={getTranslation(languages.general, "change_subscription")} buttonColor="primary">
              <div>Test</div>
            </Modal>
          }>
            <Table data={{ nodes: data.subscriptions satisfies TableNode[] }} columns={subsItems} />
          </Card>

          <div className="mt-6">
            <Card title={getTranslation(languages.general, "token_list")}>
              <Table data={{ nodes: [] }} columns={tokenItems} />
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
