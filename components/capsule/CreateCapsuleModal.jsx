import Modal from "../ui/Modal";
import CreateCapsuleCard from "./CreateCapsuleCard";

const DETAILS_HEADING = "create-capsule-details-heading";

/**
 * The Create Capsule popup: "Let's Create Your Capsule" (event name + date).
 * No sign-in is needed: the capsule belongs to this browser (its visitor ID,
 * sent by CreateCapsuleCard), or to the user if one is already signed in.
 * (The old "Get Started" login step is not shown; its code is still in
 * components/auth/LoginCard.jsx.)
 *
 * @param customerId the signed-in user's id, if there is one (else null)
 * @param onClose    () => void
 * @param onCreated  (capsule) => void, called after the capsule is saved
 */
export default function CreateCapsuleModal({ open, customerId = null, onClose, onCreated }) {
  return (
    <Modal open={open} onClose={onClose} labelledBy={DETAILS_HEADING}>
      <CreateCapsuleCard customerId={customerId} headingId={DETAILS_HEADING} onCreated={onCreated} />
    </Modal>
  );
}
