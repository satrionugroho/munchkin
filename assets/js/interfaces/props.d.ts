import { Sort } from "@table-library/react-table-library/types/sort";
import { FundamentalData } from "../models";
import { AssetData, CalculationData, CalculationSchema, LanguageTranslationSchema, PriceModelSchema, TransactionData, UserProductData, ValuationData } from "./data";
import { KeyVal, NormalizedLabel } from "./general";
import { Data, TableNode } from "@table-library/react-table-library/types/table";
import { Pagination } from "@table-library/react-table-library/types/pagination";

export interface AssetProps {
  id: number;
  name: string;
  address: string;
  email: string;
  industry: string;
  subindustry?: string;
  sector: string;
  subsector?: string;
  website?: string;
  type_id?: KeyVal;
}

export interface ListItemProps {
  key: string;
  value: string | React.ReactNode;
  icon?: string;
}

export interface ListProps {
  id?: string;
  title?: string;
  items: Array<ListItemProps>;
}

export interface AnalyzeProps {
  container: HTMLDivElement;
  token: string;
  socket: any;
}

export interface AnalyzeComponentProps {
  data: ValuationData;
  translation: LanguageTranslationSchema;
  price: PriceModelSchema;
  calculation: CalculationData;
  calculationDispatch: Function;
  active: string;
}

export interface TabProps {
  id: string;
  active: string;
  items: Array<TabItemProps>;
  onClick?: Function;
  children: React.ReactNode;
  type?: "plain" | "lift" | "border" | "box";
}

export interface TabItemProps extends NormalizedLabel {
  activated?: string;
  kind?: string;
  background?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}

export interface GeneralAssetProps {
  data: AssetData;
  translation: LanguageTranslationSchema;
}

export interface InputProps {
  name: string;
  label?: string;
  id?: string;
  type?: string;
  options?: any;
  required?: boolean;
  autoComplete?: string;
  step?: number;
  min?: number;
  max?: number;
  defaultValue?: string | number;
  disabled?: boolean;
  onChange?: any;
  loadOptions?: any;
  placeholder?: any;
  description?: string;
}

export interface LabelProps {
  text: string;
  id?: string;
  required?: boolean;
}

export interface OptionProps {
  label: string;
  value: string;
}

export interface SelectProps {
  id?: string;
  required?: boolean;
  label?: string;
  className?: string;
  multiple?: boolean;
  name: string;
  defaultValue?: string | number;
  options: Array<OptionProps>;
}

export interface ValuationProps {
  translation: LanguageTranslationSchema;
  calculation: CalculationData;
  dispatch?: Function;
  fundamental?: FundamentalData[];
  id: string;
}

export interface ValuationComponentProps {
  active: string;
  result: CalculationData;
  dispatch: Function;
  translation: LanguageTranslationSchema;
  fundamental: FundamentalData[];
  price: PriceModelSchema;
}

export interface StatementsProps {
  data: Array<FundamentalData>;
  translation: LanguageTranslationSchema;
}

export interface RawDataItemProps {
  data: Array<Record<string, any>>;
  translation: LanguageTranslationSchema;
}

export interface CollapsibleProps {
  title: string;
  children: React.ReactNode;
}

export interface RollingProps {
  data: Array<Record<string, any>>;
  type: string;
  translation: LanguageTranslationSchema;
}

export interface RollingPeriodProps {
  data: Array<Record<string, any>>;
  title: string;
}

export interface CalculationPresentationProps<T> {
  calculation: CalculationSchema<T>;
  translation: LanguageTranslationSchema;
  dispatch?: Function;
}

export interface CalculationPresentationLayoutProps<T> {
  dispatch?: Function;
  title: string;
  description: string;
  calculation: CalculationSchema<T>;
  translation: LanguageTranslationSchema;
  children: React.ReactNode;
  form?: React.ReactNode;
  score?: React.ReactNode;
  input?: React.ReactNode;
  no_eval?: boolean;
}

export interface ModelScoreProps {
  translation: LanguageTranslationSchema;
  types: Record<string, string>;
  data: {
    data: any[];
    types: Record<string, string>;
  } | any[];
}

export interface OverviewProps {
  data: PriceModelSchema;
  fundamental: FundamentalData[];
  translation: LanguageTranslationSchema;
}

export interface OverviewStatementTableProps {
  fundamental: FundamentalData[];
  keys: string[];
  type: string;
  translation: LanguageTranslationSchema;
}


export interface TransactionProps {
  socket: any;
  container: HTMLElement;
}

export interface TransactionListProps {
  type: string;
  data: TransactionData[];
  loading: boolean;
  languages: LanguageTranslationSchema;
  setLoading: Function;
}

export type ButtonColor = "neutral" | "primary" | "secondary" | "info" | "accent" | "success" | "error" | "warning" | "normal";
export type ButtonType = "button" | "reset" | "submit";
export type ButtonKind = "soft" | "outline" | "dash" | "active" | "ghost" | "normal";
export type DefaultSize = "xs" | "sm" | "md" | "lg" | "xl";
export type DefaultNotification = "error" | "info" | "success" | "warning";

export interface ButtonProps {
  title: string | React.ReactNode;
  color?: ButtonColor;
  type?: ButtonType;
  kind?: ButtonKind;
  size?: DefaultSize;
  className?: string;
  onClick?: Function;
}

export interface DefaultModalProps {
  id: string;
  buttonColor?: string;
  buttonType?: string;
  closeTitle?: string;
  exitButton?: boolean;
  width?: DefaultSize;
  children: React.ReactNode;
}

export interface DropdownItemProps {
  name: string;
  id: string;
  onClick?: Function;
}

export interface DropdownProps {
  title: string;
  buttonColor?: string;
  buttonType?: string;
  children: React.ReactNode;
}

export interface CreateTransactionProps {
  container: HTMLElement;
  socket: any;
}

export interface BuyTransactionProps {
  socket: any;
  onSubmit: Function;
  userId: string;
}

export interface TableColumn {
  id?: string | number;
  label: string;
  renderCell: Function
}

export interface StatItemProps {
  title?: string;
  subtitle: string;
  value: string | number;
  description?: string;
  background?: string;
  href?: string;
}

export interface StatProps {
  items: StatItemProps[]
}

export interface CalculationFormProps {
  translation: LanguageTranslationSchema;
  calculation: any;
  dispatch?: Function;
}

export type NumberFormat =
  | "currency"
  | "whole"
  | "percentage"
  | "normal"

export interface EvaluationItemPpops {
  label: string;
  value: string | number;
  secondValue?: string | number;
  expected?: string;
  type?: NumberFormat;
  bordered?: boolean;
}

export interface ModelInputProps {
  translation: LanguageTranslationSchema;
  data: any[];
  types: Record<string, string>;
}

export interface QualityLayoutProps {
  translation: LanguageTranslationSchema;
  calculation: CalculationData;
  price: PriceModelSchema;
  fundamental: FundamentalData[];
}

export interface QualityComponentProps {
  active: string;
  translation: LanguageTranslationSchema;
  result: CalculationData;
}

export interface QualityItemProps<T> {
  calculation: CalculationSchema<T>;
  translation: LanguageTranslationSchema;
}

export interface SidebarItemProps {
  key: string;
  ref: string;
  title: string;
  icon?: string;
  prefix?: string;
  method?: string;
}

export interface SidebarProps {
  caption: string | React.ReactNode;
  paths: SidebarItemProps[];
  bottomPaths?: SidebarItemProps[];
}

export interface PaginationInfoProps {
  totalData: number;
  current: number;
  totalPage: number;
}

export interface TableProps<T extends TableNode> {
  data: Data<T>;
  sort?: Sort<T>;
  pagination?: Pagination<T>;
  columns: TableColumn[];
  pageInfo?: PaginationInfoProps;
}

export interface PaginationLayoutProps<T extends TableNode> {
  skip: boolean;
  info: PaginationInfoProps;
  pagination?: Pagination<T>;
}

export interface CardProps {
  title: string;
  children: React.ReactNode;
  image?: string;
  description?: string;
  actions?: React.ReactNode;
  size?: DefaultSize;
  actionPosition?: "top" | "bottom"
}

export interface NotificationProps {
  body: string | React.ReactNode;
  title?: string;
  type?: DefaultNotification;
  onClose?: Function;
}

export interface UserTierProps {
  product?: UserProductData;
}
