terraform {
  required_version = ">= 1.5.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.0"
    }
  }
}

provider "azurerm" {
  features {}
  subscription_id = var.subscription_id
}

resource "azurerm_resource_group" "co3404" {
  name     = var.resource_group_name
  location = var.location
}

resource "azurerm_linux_virtual_machine" "kong_vm" {
  name                = var.kong_vm_name
  resource_group_name = azurerm_resource_group.co3404.name
  location            = azurerm_resource_group.co3404.location
  size                = var.kong_vm_size
  admin_username      = var.admin_username

  network_interface_ids = [azurerm_network_interface.kong_nic.id]

  admin_ssh_key {
    username   = var.admin_username
    public_key = var.ssh_public_key
  }

  os_disk {
    caching              = "ReadWrite"
    storage_account_type = "Standard_LRS"
  }

  source_image_reference {
    publisher = "Canonical"
    offer     = "0001-com-ubuntu-server-jammy"
    sku       = "22_04-lts"
    version   = "latest"
  }
}

resource "azurerm_virtual_network" "co3404" {
  name                = "${var.resource_group_name}-vnet"
  resource_group_name = azurerm_resource_group.co3404.name
  location            = azurerm_resource_group.co3404.location
  address_space       = ["10.20.0.0/16"]
}

resource "azurerm_subnet" "co3404" {
  name                 = "default"
  resource_group_name  = azurerm_resource_group.co3404.name
  virtual_network_name = azurerm_virtual_network.co3404.name
  address_prefixes     = ["10.20.1.0/24"]
}

resource "azurerm_public_ip" "kong" {
  name                = "${var.kong_vm_name}-pip"
  resource_group_name = azurerm_resource_group.co3404.name
  location            = azurerm_resource_group.co3404.location
  allocation_method   = "Static"
  sku                 = "Standard"
}

resource "azurerm_network_interface" "kong_nic" {
  name                = "${var.kong_vm_name}-nic"
  resource_group_name = azurerm_resource_group.co3404.name
  location            = azurerm_resource_group.co3404.location

  ip_configuration {
    name                          = "internal"
    subnet_id                     = azurerm_subnet.co3404.id
    private_ip_address_allocation = "Dynamic"
    public_ip_address_id          = azurerm_public_ip.kong.id
  }
}
