import { useCreditForm } from "@/components/CreditFormContext";
import BioDataForm, { BioDataFormProps } from "./BioDataForm";

export default function BioDataFormWithContext(props: Omit<BioDataFormProps, 'formData' | 'setFormData'>) {
    const { formData, setFormData } = useCreditForm();
    return <BioDataForm {...props}
        formData={formData}
        onPrevious={props.onPrevious}
        onNext={(data) => {
            setFormData?.(data);
            props.onNext?.(data);
        }} />;
}
