import { ModalHeader } from 'lifeforge-ui'

function EntryDetailModal({
  onClose,
  data
}: {
  onClose: () => void
  data: {
    id: string
  }
}) {
  return (
    <div className="min-w-[60vw]">
      <ModalHeader
        icon="tabler:info-circle"
        title="Schematic Details"
        onClose={onClose}
      />
    </div>
  )
}

export default EntryDetailModal
