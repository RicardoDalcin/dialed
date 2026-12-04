// PROTO:add-gear — adding a grinder, brewer, kettle or scale, three ways. Delete with src/proto.
import { useVariant } from '../picker';
import { AskVersion } from './ask-version';
import { CatalogVersion } from './catalog-version';
import { FormVersion } from './form-version';

export default function AddGearProto() {
  const v = useVariant('add-gear');
  return v === 0 ? <CatalogVersion /> : v === 1 ? <FormVersion /> : <AskVersion />;
}
