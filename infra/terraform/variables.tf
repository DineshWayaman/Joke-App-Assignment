variable "subscription_id" {
  type = string
}

variable "resource_group_name" {
  type    = string
  default = "co3404-rg"
}

variable "location" {
  type    = string
  default = "uksouth"
}

variable "kong_vm_name" {
  type    = string
  default = "co3404-kong-vm"
}

variable "kong_vm_size" {
  type    = string
  default = "Standard_B1s"
}

variable "admin_username" {
  type    = string
  default = "azureuser"
}

variable "ssh_public_key" {
  type = string
}
